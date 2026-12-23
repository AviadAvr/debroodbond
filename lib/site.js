// Base path of the site (empty on Cloudflare Pages, "/debroodbond" on GitHub Pages).
// Links from next/link get it automatically; plain <img> and <link> paths need asset().
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const asset = (src) => (src && src.startsWith("/") ? BASE + src : src);
