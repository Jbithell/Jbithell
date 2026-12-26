import { bindings, defineConfig, triggers } from "cf/config";

/**
 * The Worker's configuration, read by `cf`, the Astro Cloudflare adapter and `emdash migrate`.
 * https://developers.cloudflare.com/cf/projects/cloudflare-config/
 */
export default defineConfig({
  // Saves cf looking it up, so the Workers Builds token needs fewer permissions. It isn't a secret
  // pragma: allowlist nextline secret
  accountId: "45bac1175cf5fafe9dffbeb41ecea928",
  worker: {
    name: "jbithellcom",
    compatibilityDate: "2026-02-24",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker.ts",
    // www.jbithell.com redirects to jbithell.com (see src/outer-middleware.ts)
    domains: ["jbithell.com", "www.jbithell.com"],
    workersDev: false,
    // Preview URLs for each version and branch. They use the production database and bucket
    previewUrls: true,
    // Run the Worker next to the D1 primary, as each uncached page makes several D1 queries.
    // aws:eu-west-2 (London) suits a D1 database in Western Europe (WEUR): check its location under
    // Storage & databases > D1 and change this if it's elsewhere. Don't enable D1 read replicas with this
    placement: {
      mode: "targeted",
      region: "aws:eu-west-2",
    },
    triggers: [
      // EmDash scheduled publishing and maintenance. Scheduled posts rebuild the site through
      // src/plugins/rebuild.ts when they're published
      triggers.scheduled({ schedule: "* * * * *" }),
    ],
    env: {
      // EmDash's public origin. Passkeys are tied to it, so the setup wizard and sign-in only work
      // on this domain (not on preview URLs, which share the production database). For local
      // development, override it in .dev.vars or sign in with the dev bypass
      EMDASH_SITE_URL: bindings.text("https://jbithell.com"),
      // EmDash content. `emdash migrate` finds the production database from this ID
      DB: bindings.d1({
        name: "jbithellcom",
        id: "86413729-f1dc-4b97-8a7e-328634c8ae22",
        // Workers Builds prerenders the site from the production database. Only builds there use it
        // (see `remoteBindings` in astro.config.mjs). Local builds and `npm run dev` use a local database
        dev: { remote: true },
      }),
      // EmDash media
      MEDIA: bindings.r2({ name: "jbithellcom-media" }),
      // Resizes images for the EmDash admin. The public site's images are resized while building
      IMAGES: bindings.images({}),
      CF_VERSION_METADATA: bindings.versionMetadata(),
    },
    observability: {
      logs: {
        enabled: true,
        headSamplingRate: 1,
        persist: true,
        invocationLogs: true,
      },
      traces: {
        enabled: true,
        headSamplingRate: 1,
        persist: true,
      },
    },
  },
});
