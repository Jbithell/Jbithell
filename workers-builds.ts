/**
 * The commands Workers Builds runs to build and deploy the site (see "Deploying" in DEVELOPMENT.md):
 *
 *   node workers-builds.ts deploy   Deploy command, for the production branch. Applies EmDash's
 *                                   database migrations, prerenders the site from the production
 *                                   database, then deploys it
 *   node workers-builds.ts preview  Version command, for every other branch. Builds the site and
 *                                   uploads it as a version with a preview URL, without deploying it
 *
 * Workers Builds has no build command, as both of these build the site themselves.
 *
 * EmDash's migrations are applied here rather than by the Worker (see `migrations` in
 * astro.config.mjs), so the database is migrated before the site is prerendered from it and before
 * the new code is deployed. Only the deploy command migrates it: previews share the production
 * database, so the version command stops if its branch needs a migration that isn't applied yet.
 *
 * Migrating needs a CLOUDFLARE_API_TOKEN build secret that can edit D1.
 */
import { spawnSync } from "node:child_process";
import { delimiter, join } from "node:path";

/**
 * Identifies the production database (the account and database IDs in cloudflare.config.ts), so
 * migrations are never applied to anything else. `emdash migrate` stops if its target doesn't match.
 * After deliberately moving to another database, review what this prints and copy its fingerprint:
 *
 *   CLOUDFLARE_API_TOKEN=... npx emdash migrate --status --cloudflare-config cloudflare.config.ts
 */
const PRODUCTION_DATABASE_FINGERPRINT =
  // A hash of those two IDs, not a secret
  // pragma: allowlist nextline secret
  "aaad5e432b9da4c9cecd7d70adb0dab1bc4c70e64a1a29a456b3265f75e7f7eb";

// Exit codes of `emdash migrate --check`
const UP_TO_DATE = 0;
const PENDING = 2;
const UNKNOWN_APPLIED = 3;

const MIGRATE = ["migrate", "--cloudflare-config", "cloudflare.config.ts"];

const env = {
  ...process.env,
  PATH: [join(import.meta.dirname, "node_modules", ".bin"), process.env.PATH].join(delimiter),
  CF_SEND_TELEMETRY: "false",
};

/** Runs a command from node_modules/.bin and returns its exit code */
function exitCode(command: string, args: string[]): number {
  console.log(`\n$ ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd: import.meta.dirname, env, stdio: "inherit" });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

/** Runs a command and stops the build if it fails */
function run(command: string, args: string[]) {
  const code = exitCode(command, args);
  if (code !== 0) fail(`${command} ${args[0]} failed (exit code ${code})`);
}

function fail(message: string): never {
  console.error(`\n✘ ${message}`);
  process.exit(1);
}

/** Compares the production database with the migrations of the EmDash version being built */
function checkMigrations(): number {
  // Writes the manifest of this build's migrations to .emdash/migrations.json
  run("astro", ["sync"]);
  const status = exitCode("emdash", [...MIGRATE, "--check"]);
  if (![UP_TO_DATE, PENDING, UNKNOWN_APPLIED].includes(status)) {
    fail(`Couldn't check the database's migrations (exit code ${status}): see the error above.`);
  }
  return status;
}

function deploy() {
  const status = checkMigrations();
  if (status === UNKNOWN_APPLIED) {
    fail(
      "The production database has migrations from a newer version of EmDash than this build, so it wasn't deployed. Update EmDash, or restore the database to match.",
    );
  }
  if (status === PENDING) {
    run("emdash", [...MIGRATE, "--expected-target-fingerprint", PRODUCTION_DATABASE_FINGERPRINT]);
  }
  run("cf", ["build"]);
  run("cf", ["deploy", "--prebuilt"]);
  // Confirms the deployed code and the database agree
  run("emdash", [...MIGRATE, "--check"]);
}

function preview() {
  const status = checkMigrations();
  if (status === PENDING) {
    fail(
      "This branch needs database migrations that haven't been applied. Previews share the production database, which only production deploys migrate, so it can't be previewed until it's merged.",
    );
  }
  if (status === UNKNOWN_APPLIED) {
    console.warn(
      "\n⚠ The production database has migrations from a newer version of EmDash than this branch uses. Merge the production branch into it if the preview misbehaves.",
    );
  }
  // Builds the site, then uploads it as a version that isn't deployed. Its preview URL uses the
  // production settings and bindings. This isn't `cf previews deploy`, as the Worker hasn't been
  // switched to Worker Previews, which can't be undone and need their own settings
  run("cf", ["workers", "versions", "create"]);
}

if (!process.env.WORKERS_CI) {
  fail("This only runs in Workers Builds. Locally, use `npm run build` and `npm run deploy`.");
}

switch (process.argv[2]) {
  case "deploy":
    deploy();
    break;
  case "preview":
    preview();
    break;
  default:
    fail("Usage: node workers-builds.ts deploy|preview");
}
