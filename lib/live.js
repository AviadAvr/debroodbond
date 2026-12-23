// Client-side helpers: wrap Tina's `useTina` so pages get plain values.
// Outside the editor this just returns the build-time data; inside /admin it
// returns live data, so edits show up instantly next to the form.
import { useMemo } from "react";
import { useTina, tinaField } from "tinacms/dist/react";

export { tinaField };

// Single document, e.g. useDoc(props.home, "homePage")
export const useDoc = (payload, key) => useTina(payload).data[key];

// Collection, e.g. useList(props.plans, "plans"); each item gets a `slug`.
export const useList = (payload, key, sort) => {
  const { data } = useTina(payload);
  return useMemo(() => {
    const items = data[`${key}Connection`].edges.map((e) => ({ ...e.node, slug: e.node._sys.filename }));
    return sort ? items.sort(sort) : items;
  }, [data, key, sort]);
};

export const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);
export const byStart = (a, b) => String(a.start).localeCompare(String(b.start));
// Newest first; same-day blog posts (YYMMDD, YYMMDD-2, ...) by filename.
export const byDateDesc = (a, b) =>
  String(b.date).localeCompare(String(a.date)) || b.slug.localeCompare(a.slug, undefined, { numeric: true });
const title = (x) => x.title?.en || x.name || "";
export const byTitle = (a, b) => title(a).localeCompare(title(b));

// data-tina-field for one language of a bilingual { nl, en } field.
export const tf = (obj, lang) => tinaField(obj, lang);
