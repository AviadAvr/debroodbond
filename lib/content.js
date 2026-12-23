// Build-time content loading (only used from getStaticProps / getStaticPaths).
//
// Content is read from the committed JSON files (exactly what TinaCMS commits),
// not fetched from Tina at build time. Each document is wrapped in the same
// { query, variables, data } shape that `useTina` expects, so pages can be
// edited visually in /admin: there `useTina` swaps in live data from Tina.
import fs from "node:fs";
import path from "node:path";
import * as T from "../tina/__generated__/types";

const root = path.join(process.cwd(), "content");
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const sys = (folder, file) => ({
  filename: file.replace(/\.json$/, ""),
  basename: file,
  hasReferences: false,
  breadcrumbs: [file.replace(/\.json$/, "")],
  path: `content/${folder}/${file}`,
  relativePath: file,
  extension: ".json",
});

const node = (collection, folder, file) => ({
  __typename: cap(collection),
  id: `content/${folder}/${file}`,
  _sys: sys(folder, file),
  ...readJson(path.join(root, folder, file)),
});

// One document: GraphQL field name == collection name.
const doc = (collection, folder, file) => ({
  query: T[`${cap(collection)}Document`],
  variables: { relativePath: file },
  data: { [collection]: node(collection, folder, file) },
});

// All documents of a collection (the `<collection>Connection` query).
const list = (collection, folder) => {
  const dir = path.join(root, folder);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  return {
    query: T[`${cap(collection)}ConnectionDocument`],
    variables: {},
    data: {
      [`${collection}Connection`]: {
        edges: files.map((f) => ({ node: node(collection, folder, f) })),
      },
    },
  };
};

export const getSettings = () => doc("settings", "settings", "settings.json");
export const getPage = (name) => doc(`${name}Page`, "pages", `${name}.json`);
export const getPlans = () => list("plans", "plans");
export const getMembers = () => list("members", "members");
export const getOutlets = () => list("outlets", "outlets");
export const getEvents = () => list("events", "events");
export const getVacancies = () => list("vacancies", "vacancies");
export const getRecipes = () => list("recipes", "recipes");
export const getResources = () => list("resources", "resources");
export const getProjects = () => list("projects", "projects");
export const getBlog = () => list("blog", "blog");
export const getRecipe = (slug) => doc("recipes", "recipes", `${slug}.json`);
export const getPost = (slug) => doc("blog", "blog", `${slug}.json`);

// Filenames (without .json) of a collection, for getStaticPaths of detail pages.
export const slugs = (folder) => {
  const dir = path.join(root, folder);
  return fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))
    : [];
};
export const slugPaths = (folder) => ({
  paths: LANGS.flatMap((lang) => slugs(folder).map((slug) => ({ params: { lang, slug } }))),
  fallback: false,
});

export const LANGS = ["nl", "en"];
export const langPaths = () => ({
  paths: LANGS.map((lang) => ({ params: { lang } })),
  fallback: false,
});

// Props shared by every page (header/footer need settings).
export const baseProps = (lang) => ({ lang, settings: getSettings() });
