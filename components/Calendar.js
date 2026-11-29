import { useEffect, useMemo, useState } from "react";
import { ui, locale } from "../lib/ui";
import { dayKey, fmtTime } from "../lib/dates";
import EventModal from "./EventModal";

const pad = (n) => String(n).padStart(2, "0");

// Month grid (Monday first). Clicking an event opens a detail popup.
export default function Calendar({ events, lang }) {
  const t = ui[lang];
  const [month, setMonth] = useState(null); // { y, m } with m = 0..11
  const [todayKey, setTodayKey] = useState("");
  const [selected, setSelected] = useState(null);

  // Decide the starting month on the client (static HTML has no "now").
  useEffect(() => {
    const today = dayKey(new Date().toISOString());
    setTodayKey(today);
    const next = events.find((e) => dayKey(e.end || e.start) >= today);
    const key = next ? dayKey(next.start) : today;
    setMonth({ y: +key.slice(0, 4), m: +key.slice(5, 7) - 1 });
  }, [events]);

  const byDay = useMemo(() => {
    const map = {};
    for (const e of events) (map[dayKey(e.start)] ||= []).push(e);
    return map;
  }, [events]);

  if (!month) return <div className="calendar calendar-loading" />;

  const { y, m } = month;
  const first = new Date(Date.UTC(y, m, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);

  const monthLabel = new Intl.DateTimeFormat(locale(lang), { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  const weekdays = [...Array(7)].map((_, i) =>
    new Intl.DateTimeFormat(locale(lang), { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i)))
  );
  const shift = (delta) => {
    const d = new Date(Date.UTC(y, m + delta, 1));
    setMonth({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
  };

  return (
    <div className="calendar">
      <div className="calendar-head">
        <button className="btn btn-ghost btn-sm" onClick={() => shift(-1)} aria-label={t.prevMonth}>‹</button>
        <h3>{monthLabel}</h3>
        <button className="btn btn-ghost btn-sm" onClick={() => shift(1)} aria-label={t.nextMonth}>›</button>
      </div>
      <div className="calendar-grid">
        {weekdays.map((w) => (
          <div key={w} className="calendar-weekday">{w}</div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={i} className="calendar-cell empty" />;
          const key = `${y}-${pad(m + 1)}-${pad(d)}`;
          const list = byDay[key] || [];
          return (
            <div key={i} className={`calendar-cell${key === todayKey ? " today" : ""}${list.length ? " has-events" : ""}`}>
              <span className="calendar-day">{d}</span>
              {list.map((e) => (
                <button key={e.slug} className={`calendar-event tag-${e.type || "other"}`} onClick={() => setSelected(e)}>
                  <span className="calendar-event-time">{fmtTime(e.start, lang)}</span> {e.title?.[lang]}
                </button>
              ))}
            </div>
          );
        })}
      </div>
      <EventModal event={selected} lang={lang} onClose={() => setSelected(null)} />
    </div>
  );
}
