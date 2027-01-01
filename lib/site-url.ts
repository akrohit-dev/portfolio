/**
 * Address used in canonical links, the sitemap and share previews.
 * Vercel sets this variable at build time to the project's production domain
 * (the custom domain once one is connected, otherwise *.vercel.app).
 */
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = vercelDomain ? `https://${vercelDomain}` : "https://akrohit.dev";
