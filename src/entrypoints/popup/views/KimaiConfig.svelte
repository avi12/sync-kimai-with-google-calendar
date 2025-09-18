<script lang="ts">
  import { z } from "zod";
  import { browser } from "#imports";
  import Card from "../components/Card.svelte";
  import { kimaiCredentials } from "../states.svelte.js";
  import Button from "@/entrypoints/popup/components/Button.svelte";
  import Textbox from "@/entrypoints/popup/components/Textbox.svelte";
  import { kimaiAuthStorage } from "@/lib/shared-storage";

  const registryPlaceholder = z.registry<{ placeholder: string }>();

  const kimaiSchema = z.object({
    instanceUrl: z.url({ message: "Instance URL is invalid" })
      .refine(url => url.startsWith("https://"), { error: "Only HTTPS is supported for security reasons" })
      .refine(url => !url.endsWith("/"), { error: `Do not end with a "/"` })
      .describe("Instance URL")
      .register(registryPlaceholder, { placeholder: "https://kimai.example.com" })
  });

  function entries<T extends Record<string, unknown>>(obj: T) {
    return Object.entries(obj) as { [K in keyof T]: [K, T[K]]; }[keyof T][];
  }

  const fieldTypeMap: Record<string, string> = {
    instanceUrl: "url",
    password: "password"
  };

  const fields = entries(kimaiSchema.shape).map(([name, zodType]) => ({
    name,
    label: zodType.description,
    type: fieldTypeMap[name] ?? "text",
    el: null as HTMLInputElement | null,
    placeholder: registryPlaceholder.get(zodType)!.placeholder
  }));

  const errors = Object.fromEntries(
    Object.keys(kimaiSchema.shape).map(key => [key, ""])
  ) as Record<keyof z.infer<typeof kimaiSchema>, string>;
  let isVerifying = false;
  let showCheckmark = false;
  let showForbiddenIcon = false;

  function validateField(field: typeof fields[0]) {
    const result = kimaiSchema.pick({ [field.name]: true }).safeParse({ [field.name]: kimaiCredentials[field.name] });
    if (!result.success) {
      const error = result.error.issues[0].message;
      errors[field.name] = error;
      field.el?.setCustomValidity(error);
      field.el?.reportValidity();
    } else {
      errors[field.name] = "";
      field.el?.setCustomValidity("");
    }
  }

  const contentScriptIds = [
    "kimai-tracking",
    "kimai-navbar"
  ] as const;

  async function handleSubmit(e: Event) {
    e.preventDefault();
    isVerifying = true;
    const result = kimaiSchema.safeParse(kimaiCredentials);
    if (!result.success) {
      const tree = z.treeifyError(result.error);
      for (const field of fields) {
        const error = tree.properties?.[field.name]?.errors?.[0];
        if (error) {
          errors[field.name] = error;
          field.el?.setCustomValidity(error);
          field.el?.reportValidity();
        } else {
          errors[field.name] = "";
          field.el?.setCustomValidity("");
        }
      }
      isVerifying = false;
      return;
    }

    // Request host permissions
    try {
      const isGranted = await browser.permissions.request({
        origins: [`${kimaiCredentials.instanceUrl}/*`]
      });
      if (!isGranted) {
        isVerifying = false;
        showForbiddenIcon = true;
        return;
      }
    } catch (error) {
      console.error("Permission request failed", error);
      isVerifying = false;
      showForbiddenIcon = true;
      return;
    }

    // Register content scripts
    const registered = await browser.scripting.getRegisteredContentScripts();
    const registeredIds = registered.map(({ id }) => id);

    const toRegister = [];
    const toUpdate = [];

    for (const id of contentScriptIds) {
      const script = {
        id,
        js: [`content-scripts/${id}.js`],
        css: [`content-scripts/${id}.css`],
        matches: [`${kimaiCredentials.instanceUrl}/*`]
      };
      if (!registeredIds.includes(id)) {
        toRegister.push(script);
      } else {
        toUpdate.push(script);
      }
    }

    if (toRegister.length > 0) {
      await browser.scripting.registerContentScripts(toRegister);
    }

    if (toUpdate.length > 0) {
      await browser.scripting.updateContentScripts(toUpdate);
    }
    isVerifying = false;
    showCheckmark = true;

    await kimaiAuthStorage.setValue({ instanceUrl: kimaiCredentials.instanceUrl });
  }
</script>

<Card>
  {#snippet header()}
    <h2>Step 3: Kimai Configuration</h2>
  {/snippet}

  {#snippet content()}
    <form onsubmit={handleSubmit}>
      {#each fields as field(field.name)}
        <div class="field">
          <label for="kimai-{field.name}">{field.label}</label>
          <Textbox required id="kimai-{field.name}" name={field.type} type={field.type} bind:inputRef={field.el}
            placeholder={field.placeholder}
            bind:value={kimaiCredentials[field.name]} oninput={() => {
              validateField(field);
              showCheckmark = false;
              showForbiddenIcon = false;
            }}/>
        </div>
      {/each}
      <Button disabled={isVerifying || Object.values(errors).some(e => e !== "")} variant="ghost" fullWidth>
        {#if showCheckmark}
          <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" viewBox="0 0 98.5 98.5" xml:space="preserve"
            class="checkmark-svg">
            <path class="checkmark" fill="none" stroke-width="8" stroke-miterlimit="10" d="M81.7,17.8C73.5,9.3,62,4,49.2,4
              C24.3,4,4,24.3,4,49.2s20.3,45.2,45.2,45.2s45.2-20.3,45.2-45.2c0-8.6-2.4-16.6-6.5-23.4l0,0L45.6,68.2L24.7,47.3"/>
          </svg>
          Saved
        {:else if showForbiddenIcon}
          <svg class="forbidden-svg" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
          </svg>
          Failed to save
        {:else}
          Save
        {/if}
      </Button>
    </form>
  {/snippet}
</Card>

<style>
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.5em;

    &:not(:last-of-type) {
      margin-bottom: 1em;
    }

    &:last-of-type {
      margin-bottom: 1.5em;
    }
  }

  .checkmark-svg {
    width: 1em;
    height: 1em;
    display: inline-block;
    vertical-align: middle;
    margin-right: 0.5em;
  }

  .checkmark {
    stroke: green;
    stroke-dashoffset: 745.7485;
    stroke-dasharray: 745.7485;
    animation: dash 2s ease-out forwards;
  }

  @keyframes dash {
    from {
      stroke-dashoffset: 745.7485;
    }

    to {
      stroke-dashoffset: 0;
    }
  }

  .forbidden-svg {
    width: 1em;
    height: 1em;
    display: inline-block;
    vertical-align: middle;
    margin-right: 0.5em;
    stroke: red;
    animation: shake 0.5s cubic-bezier(.36, .07, .19, .97) both;
    transform: translate3d(0, 0, 0);
    backface-visibility: hidden;
    perspective: 1000px;
  }

  @keyframes shake {
    10%, 90% {
      transform: translate3d(-1px, 0, 0);
    }

    20%, 80% {
      transform: translate3d(2px, 0, 0);
    }

    30%, 50%, 70% {
      transform: translate3d(-4px, 0, 0);
    }

    40%, 60% {
      transform: translate3d(4px, 0, 0);
    }
  }
</style>
