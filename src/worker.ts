import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";

export { PluginBridge };

export default {
  ...handler,
  // Runs scheduled publishing and maintenance from the scheduled trigger in cloudflare.config.ts
  scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
