<script lang="ts">
  import Card from "../components/Card.svelte";
  import { googleUser, handleSignIn, handleSignOut } from "../states.svelte.js";
  import Button from "@/entrypoints/popup/components/Button.svelte";

  let isSigningIn = false;

  async function signIn() {
    isSigningIn = true;
    try {
      await handleSignIn();
    } finally {
      isSigningIn = false;
    }
  }
</script>


<Card>
  {#snippet header()}
    <h2>Step 1: Google Account</h2>
    {#if !googleUser.auth && !googleUser.user}
      <p class="subheader">Connect your Google account to access your calendars.</p>
    {/if}
  {/snippet}
  {#snippet content()}
    {#if googleUser.auth && googleUser.user}
      <div class="signed-in-container">
        <div class="user-info">
          <img class="user-avatar" src={googleUser.user.picture} alt="">
          <div class="user-details">
            <span class="user-name">{googleUser.user.name}</span>
            <span class="user-email">{googleUser.user.email}</span>
            <span class="connection-status">Connected</span>
          </div>
        </div>
        {#if googleUser.isTokenValid}
          <Button onclick={handleSignOut} variant="primary">
            Sign Out
          </Button>
        {:else}
          <Button onclick={handleSignIn} variant="primary">
            Sign in again
          </Button>
        {/if}
      </div>
    {:else}
      <Button onclick={signIn} variant="primary" fullWidth disabled={isSigningIn}>
        {#if isSigningIn}
          Signing in...
        {:else}
          Sign in with Google
        {/if}
      </Button>
    {/if}
  {/snippet}
</Card>

<style>
  :root {
    --btn-bg-color: hsl(197deg 71% 51%);
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --btn-bg-color: hsl(197deg 71% 51%);
    }
  }

  .signed-in-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .user-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
  }

  .user-details {
    display: flex;
    flex-direction: column;
  }

  .user-name {
    font-weight: 500;
  }

  .user-email {
    font-size: 0.875rem;
    color: var(--user-email-color);
  }

  .connection-status {
    font-size: 0.75rem;
    color: var(--connection-status-color);
  }

  .subheader {
    --color-subheader: hsl(215.4deg 16.3% 46.9%);

    color: var(--color-subheader);

    @media (prefers-color-scheme: dark) {
      --color-subheader: hsl(215deg 20.2% 65.1%);
    }
  }
</style>
