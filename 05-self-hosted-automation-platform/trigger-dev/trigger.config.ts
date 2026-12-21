import { defineConfig } from "@trigger.dev/sdk";

export default defineConfig({
  // Replace with your actual project ref from cloud.trigger.dev
  // Go to: your project → Settings → Project ref (looks like proj_xxxxxxxxxx)
  project: process.env.TRIGGER_PROJECT_REF ?? "proj_xxxxxxxxxxxxxxxxxxxx",
  dirs: ["./src/trigger"],
  maxDuration: 300,
  build: {},
});
