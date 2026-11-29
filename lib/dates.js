import { locale, TZ } from "./ui";

// "YYYY-MM-DD" of an ISO timestamp, in Dutch local time.
export const dayKey = (iso) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(iso)
  );

export const fmtDate = (iso, lang, opts = {}) =>
  new Intl.DateTimeFormat(locale(lang), {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    ...opts,
  }).format(new Date(iso));

export const fmtTime = (iso, lang) =>
  new Intl.DateTimeFormat(locale(lang), { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export const fmtRange = (ev, lang) => {
  const date = fmtDate(ev.start, lang);
  if (!ev.end) return `${date}, ${fmtTime(ev.start, lang)}`;
  return `${date}, ${fmtTime(ev.start, lang)} – ${fmtTime(ev.end, lang)}`;
};

const gcalStamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export const googleCalendarUrl = (ev, lang) => {
  const end = ev.end || new Date(new Date(ev.start).getTime() + 3600e3).toISOString();
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title?.[lang] || "",
    dates: `${gcalStamp(ev.start)}/${gcalStamp(end)}`,
    details: ev.description?.[lang] || "",
    location: [ev.location, ev.address].filter(Boolean).join(", "),
  });
  return `https://calendar.google.com/calendar/render?${p}`;
};
