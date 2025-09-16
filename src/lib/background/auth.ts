import { status } from "http-status";
import { jwtDecode } from "jwt-decode";
import { storage } from "#imports";
import { MessageType, onMessage } from "@/lib/messaging";
import { googleAuthStorage, googleUserStorage } from "@/lib/shared-storage";
import {
  AsSearchParams,
  GoogleApiError,
  GoogleAuthAccessTokenRequest,
  GoogleAuthAccessTokenResponse,
  GoogleAuthCodeRequest,
  GoogleAuthRefreshTokenRequest,
  GoogleOauthTokenError,
  GoogleUser
} from "@/lib/types";

export const pendingRequestsStorage = storage.defineItem<Array<{ url: string; options: RequestInit }>>(
  "local:pendingRequests",
  { fallback: [] }
);

export async function getRefreshAccessToken() {
  const authData = await googleAuthStorage.getValue();
  if (!authData?.refreshToken) {
    return null;
  }

  const bodyParams: GoogleAuthRefreshTokenRequest = {
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    client_secret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET,
    refresh_token: authData.refreshToken,
    grant_type: "refresh_token"
  };
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: JSON.stringify(bodyParams)
    });

    if (!tokenResponse.ok) {
      return null;
    }

    const tokenData: GoogleAuthAccessTokenResponse = await tokenResponse.json();
    const accessToken = tokenData.access_token;
    const expiresAt = Date.now() + tokenData.expires_in * 1000;

    await googleAuthStorage.setValue({
      ...authData,
      accessToken,
      expiresAt
    });

    return accessToken;
  } catch {
    return null;
  }
}

export async function authenticatedGoogleFetch(url: string, options: RequestInit): Promise<Response> {
  try {
    const callFetch = (token: string) =>
      fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${token}`
        }
      });

    let accessToken = await getValidAccessToken();
    if (!accessToken) {
      await enqueuePendingRequest(url, options);
      return unauthorizedResponse();
    }

    let response = await callFetch(accessToken);

    if (response.status === status.UNAUTHORIZED) {
      accessToken = await getRefreshAccessToken();
      if (!accessToken) {
        await googleAuthStorage.removeValue();
        await googleUserStorage.removeValue();
        await enqueuePendingRequest(url, options);
        return unauthorizedResponse();
      }
      response = await callFetch(accessToken);
    }

    return response;
  } catch {
    return new Response(JSON.stringify({ message: "Network error" }), { status: status.SERVICE_UNAVAILABLE });
  }
}

export async function getValidAccessToken() {
  const authData = await googleAuthStorage.getValue();
  if (!authData?.accessToken) {
    return null;
  }

  const isExpired = !authData.expiresAt || Date.now() + 5 * 60 * 1000 > authData.expiresAt;
  if (isExpired) {
    return getRefreshAccessToken();
  }

  return authData.accessToken;
}

function unauthorizedResponse(): Response {
  const errorBody: GoogleApiError = {
    error: {
      code: status.UNAUTHORIZED,
      message: "RE_AUTHENTICATION_REQUIRED",
      status: "UNAUTHENTICATED"
    }
  };
  return new Response(JSON.stringify(errorBody), {
    status: status.UNAUTHORIZED,
    statusText: "Unauthorized"
  });
}

async function enqueuePendingRequest(url: string, options: RequestInit) {
  const current = await pendingRequestsStorage.getValue();
  await pendingRequestsStorage.setValue([...current, { url, options }]);
}

export async function replayPendingRequests() {
  const queue = await pendingRequestsStorage.getValue();
  if (!queue.length) {
    return;
  }
  const remaining: Array<{ url: string; options: RequestInit }> = [];
  for (const req of queue) {
    const token = await getValidAccessToken();
    if (!token) {
      remaining.push(req);
      break;
    }
    await authenticatedGoogleFetch(req.url, req.options);
  }
  await pendingRequestsStorage.setValue(remaining);
}

export function registerAuthListeners() {
  onMessage(MessageType.GOOGLE_AUTHENTICATION, async () => {
    try {
      const redirect_uri = browser.identity.getRedirectURL();
      const searchParams: AsSearchParams<GoogleAuthCodeRequest> = {
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        redirect_uri,
        response_type: "code",
        scope: [
          "openid",
          "https://www.googleapis.com/auth/calendar",
          "https://www.googleapis.com/auth/calendar.events",
          "https://www.googleapis.com/auth/userinfo.profile",
          "https://www.googleapis.com/auth/userinfo.email"
        ].join(" "),
        prompt: "consent",
        access_type: "offline"
      };

      const responseUrl = await browser.identity.launchWebAuthFlow({
        url: `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams(searchParams)}`,
        interactive: true
      });

      if (!responseUrl) {
        return { success: false, error: "Authentication failed" };
      }

      const code = new URL(responseUrl).searchParams.get("code");
      if (!code) {
        return { success: false, error: "Authentication failed: no code" };
      }

      const bodyParams: GoogleAuthAccessTokenRequest = {
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        client_secret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET,
        redirect_uri,
        code,
        grant_type: "authorization_code"
      };
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        body: JSON.stringify(bodyParams)
      });

      if (!tokenResponse.ok) {
        const error: GoogleOauthTokenError = await tokenResponse.json();
        return {
          success: false,
          error: `Token exchange failed: ${tokenResponse.status} ${error.error_description || error.error}`
        };
      }
      const tokenData: GoogleAuthAccessTokenResponse = await tokenResponse.json();
      if (!tokenData.access_token) {
        return { success: false, error: "Invalid token response: access_token missing" };
      }

      const googleUser: GoogleUser = jwtDecode(tokenData.id_token);
      await googleAuthStorage.setValue({
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: Date.now() + tokenData.expires_in * 1000
      });
      await googleUserStorage.setValue(googleUser);

      await replayPendingRequests();

      return { success: true, payload: {} };
    } catch (e: unknown) {
      return { success: false, error: (e as Error).message };
    }
  });

  onMessage(MessageType.VERIFY_GOOGLE_TOKEN, async () => {
    try {
      const accessToken = await getValidAccessToken();
      return { success: true, payload: { valid: Boolean(accessToken) } };
    } catch (e: unknown) {
      return { success: false, error: (e as Error).message };
    }
  });

  onMessage(MessageType.RETRY_PENDING_REQUESTS, async () => {
    try {
      await replayPendingRequests();
      return { success: true, payload: {} };
    } catch (e: unknown) {
      return { success: false, error: (e as Error).message };
    }
  });
}

