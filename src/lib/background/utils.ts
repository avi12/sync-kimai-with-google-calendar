import { GoogleApiError } from "@/lib/types";

export async function formatGoogleApiError(response: Response): Promise<string> {
  const errorJson: GoogleApiError = await response.json();
  if (errorJson?.error?.message) {
    return errorJson.error.message;
  }

  return `Request failed with status: ${response.status}`;
}