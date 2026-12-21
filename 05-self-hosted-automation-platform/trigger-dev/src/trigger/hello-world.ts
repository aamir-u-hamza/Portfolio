import { task } from "@trigger.dev/sdk";

export const helloWorld = task({
  id: "hello-world",
  run: async (payload: { message?: string }) => {
    console.log("Hello from Trigger.dev!", payload.message ?? "no message");
    return { success: true };
  },
});
