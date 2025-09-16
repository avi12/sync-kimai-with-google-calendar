import svelteSVG from "@hazycora/vite-plugin-svelte-svg";
import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: "src",
  publicDir: "src/public",
  modules: ["@wxt-dev/module-svelte"],
  manifest: {
    name: "Sync Kimai with Google Calendar",
    permissions: ["storage", "identity", "scripting"],
    optional_host_permissions: ["https://*/**"],
    web_accessible_resources: [
      {
        resources: ["content-scripts/*"],
        matches: ["<all_urls>"]
      }
    ],
    key: "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA1ZMLVVRtsJyNZCq9Xl56wGY3t18P7Bjoccbagre+khDkhAHUeI8QjT+93uN8zOh2UdWxjAiuObFJj/wRU/yPP56wzSzfXzSr87PYguu6A0ne7ULt/YZdqIscdbjaDeFnGOF0Epthme9grTN4vz742d6qiAWEh3fbDqCO/FMJ7XK/yu7onGTGUfznezKeTaUXtZpfjMw43/BKVxcSJmluuHkZ/0/Dx6fefWSytp8w8oofnCgrkLnX2t6MQQWnjBaewPGN5HUaHEDkyhdXf4KZU2a6qApXcxL33jup6avWYOcgb4lN+ST5ParaXO713f69AgoRaTfEs83eQrUV/tJc8wIDAQAB",
    author: {
      email: "avi6106@gmail.com"
    }
  },
  webExt: {
    disabled: true
  },
  vite: () => ({
    plugins: [
      svelteSVG({
        requireSuffix: false,
        svgoConfig: {}
      })
    ]
  })
});
