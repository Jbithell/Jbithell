import { defineMiddleware } from "astro:middleware";
import { securityHeaders } from "./lib/headers";

// The site's own domain, from `site` in astro.config.mjs
const site = new URL(import.meta.env.SITE);

/**
 * Runs before EmDash (see `middleware.outer` in astro.config.mjs), so www requests are redirected,
 * admin pages included, without starting EmDash or querying the database. Prerendered pages are
 * served without running the Worker, so a Redirect Rule redirects those (see DEVELOPMENT.md)
 */
export const onRequest = defineMiddleware(async (context, next) => {
  if (context.url.host === `www.${site.host}`) {
    return new Response(null, {
      status: 301,
      headers: {
        ...securityHeaders,
        Location: new URL(context.url.pathname + context.url.search, site).href,
      },
    });
  }
  const response = await next();
  // Astro writes a prerendered page whatever its status, so without this a build would publish
  // EmDash's error message as the site, such as its 503 while database migrations are pending
  if (import.meta.env.PROD && context.isPrerendered && response.status >= 500) {
    throw new Error(
      `${context.url.pathname} failed to prerender (HTTP ${response.status}): ${await response.text()}`,
    );
  }
  return response;
});
