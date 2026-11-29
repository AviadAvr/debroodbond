import { useEffect, useState } from "react";
import { ui } from "../lib/ui";
import { dayKey, fmtRange } from "../lib/dates";
import EventModal from "./EventModal";

// List of upcoming events (computed in the browser so it never goes stale).
export default function UpcomingEvents({ events, lang, limit = 3 }) {
  const t = ui[lang];
  const [list, setList] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const today = dayKey(new Date().toISOString());
    setList(events.filter((e) => dayKey(e.end || e.start) >= today).slice(0, limit));
  }, [events, limit]);

  if (!list) return null;
  if (!list.length) return <p className="muted">{t.noUpcoming}</p>;

  return (
    <>
      <ul className="event-list">
        {list.map((e) => (
          <li key={e.slug}>
            <button className="event-card" onClick={() => setSelected(e)}>
              <span className={`tag tag-${e.type || "other"}`}>{t.eventTypes[e.type || "other"]}</span>
              <strong>{e.title?.[lang]}</strong>
              <span className="muted">{fmtRange(e, lang)}</span>
              {e.location && <span className="muted">{e.location}</span>}
            </button>
          </li>
        ))}
      </ul>
      <EventModal event={selected} lang={lang} onClose={() => setSelected(null)} />
    </>
  );
}
