import React from "react";
import { useCMS, wrapFieldsWithMeta } from "tinacms";

// Blog filenames are the post date as YYMMDD, with -2, -3, ... when that day
// already has a post. Tina's `slugify` is synchronous, so this field loads the
// existing filenames first and only then fills in the date, which re-runs slugify.
const existing = new Set<string>();

export const blogFilename = (values: Record<string, any>) => {
  const d = String(values?.date || "");
  if (!/^\d{4}-\d{2}-\d{2}/.test(d)) return "";
  const base = d.slice(2, 4) + d.slice(5, 7) + d.slice(8, 10);
  let name = base;
  for (let n = 2; existing.has(name); n++) name = `${base}-${n}`;
  return name;
};

const today = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const QUERY = `query { blogConnection(first: 1000) { edges { node { _sys { filename } } } } }`;

export const BlogDateField = wrapFieldsWithMeta(({ input }: any) => {
  const cms = useCMS();
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res: any = await cms.api.tina.request(QUERY, { variables: {} });
        existing.clear();
        for (const e of res?.blogConnection?.edges || []) existing.add(e.node._sys.filename);
      } catch (err) {
        console.warn("Could not load existing blog filenames", err);
      }
      if (!alive) return;
      setReady(true);
      if (!input.value) input.onChange(today());
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <input
      type="date"
      name={input.name}
      value={input.value || ""}
      disabled={!ready}
      onChange={(e) => input.onChange(e.target.value)}
      style={{
        width: "100%",
        padding: "8px 12px",
        border: "1px solid #e1ddec",
        borderRadius: 6,
        fontSize: 14,
      }}
    />
  );
});
