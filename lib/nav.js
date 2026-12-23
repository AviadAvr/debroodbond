// Site structure: top-level tabs and the sections on those pages (keys refer to
// ui[lang].nav). `path` is relative to /<lang>/; a section's `id` is its anchor.
const sections = (page, ids) =>
  ids.map(([key, id]) => ({ key, id, path: `${page}#${id}` }));

export const NAV = [
  { key: "home", path: "" },
  {
    key: "whoWeAre",
    path: "who-we-are/",
    children: sections("who-we-are/", [
      ["team", "team"],
      ["products", "products"],
      ["missionVision", "mission-vision"],
      ["ecosystem", "ecosystem"],
    ]),
  },
  { key: "events", path: "events/" },
  {
    key: "getInvolved",
    path: "get-involved/",
    children: sections("get-involved/", [
      ["volunteer", "volunteer"],
      ["vacancies", "vacancies"],
      ["getSubscription", "subscription"],
    ]),
  },
  {
    key: "knowledgeBank",
    path: "knowledge-bank/",
    children: sections("knowledge-bank/", [
      ["recipes", "recipes"],
      ["cooperation", "cooperation"],
      ["projects", "projects"],
      ["blog", "blog"],
    ]),
  },
  { key: "subscribe", path: "subscribe/" },
  { key: "contact", path: "contact/" },
];

export const navHref = (lang, path) => `/${lang}/${path}`;
