/**
 * The site's public origin, for metadataBase, the sitemap and robots.txt.
 * Vercel sets VERCEL_PROJECT_PRODUCTION_URL (the production domain, without
 * the scheme) at build time; elsewhere this falls back to the dev server.
 */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const sitePaths = ["/", "/about", "/research", "/events", "/software"];
