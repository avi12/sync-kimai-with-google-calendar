import { defineConfig, UserManifest } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: "src",
  publicDir: "src/public",
  modules: ["@wxt-dev/module-svelte"],
  manifest({ browser }) {
    const manifest: UserManifest = {
      name: "Sync Kimai with Google Calendar",
      description: "Made by Avi (https://github.com/avi12)",
      permissions: ["storage", "identity", "scripting"],
      optional_host_permissions: ["https://*/**"],
      web_accessible_resources: [{ resources: ["content-scripts/*"], matches: ["<all_urls>"] }],
      homepage_url: "https://avi12.com"
    };
    if (browser !== "firefox") {
      manifest.key = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA1ZMLVVRtsJyNZCq9Xl56wGY3t18P7Bjoccbagre+khDkhAHUeI8QjT+93uN8zOh2UdWxjAiuObFJj/wRU/yPP56wzSzfXzSr87PYguu6A0ne7ULt/YZdqIscdbjaDeFnGOF0Epthme9grTN4vz742d6qiAWEh3fbDqCO/FMJ7XK/yu7onGTGUfznezKeTaUXtZpfjMw43/BKVxcSJmluuHkZ/0/Dx6fefWSytp8w8oofnCgrkLnX2t6MQQWnjBaewPGN5HUaHEDkyhdXf4KZU2a6qApXcxL33jup6avWYOcgb4lN+ST5ParaXO713f69AgoRaTfEs83eQrUV/tJc8wIDAQAB";
      manifest.author = {
        email: "avi6106@gmail.com"
      };
    } else {
      // @ts-expect-error Valid on Firefox
      manifest.author = "Avi <avi6106@gmail.com>";
      manifest.browser_specific_settings = {
        gecko: {
          id: "kimai-to-google-calendar@avi12.com"
        }
      };
    }
    return manifest;
  },
  hooks: {
    "build:manifestGenerated"(wxt, manifest) {
      delete manifest.content_scripts;
    }
  },
  webExt: {
    disabled: true
  }
});
