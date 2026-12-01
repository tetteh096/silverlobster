/**
 * Cache-Control values for public API routes.
 *
 * `s-maxage` lets Vercel's CDN answer repeat requests without running the function, so every
 * visitor (and every 30s menu poll) within the window shares one function run per URL.
 * `stale-while-revalidate` serves the cached copy instantly while one background run refreshes it.
 * Browsers ignore `s-maxage`, so they always ask the CDN and get fresh-enough data.
 */
export const cdnCache = (seconds: number, staleSeconds = seconds * 4) => ({
  'Cache-Control': `public, s-maxage=${seconds}, stale-while-revalidate=${staleSeconds}`,
});

/** For errors and per-user/fresh responses: never store anywhere. */
export const NO_STORE = { 'Cache-Control': 'no-store' };
