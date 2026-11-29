// Build-time content loading (only used from getStaticProps / getStaticPaths).
import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "content");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

const readCollection = (dir) => {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ slug: f.replace(/\.json$/, ""), ...readJson(path.join(full, f)) }));
};

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

export const getSettings = () => readJson(path.join(root, "settings", "settings.json"));
export const getPages = () => readJson(path.join(root, "pages", "site.json"));
export const getPlans = () => readCollection("plans").sort(byOrder);
export const getMembers = () => readCollection("members").sort(byOrder);
export const getOutlets = () => readCollection("outlets").sort(byOrder);
export const getEvents = () =>
  readCollection("events").sort((a, b) => String(a.start).localeCompare(String(b.start)));

export const LANGS = ["nl", "en"];
export const langPaths = () => ({
  paths: LANGS.map((lang) => ({ params: { lang } })),
  fallback: false,
});

// Props shared by every page (header/footer need settings).
export const baseProps = (lang) => ({ lang, settings: getSettings() });
