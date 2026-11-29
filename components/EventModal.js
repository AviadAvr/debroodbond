import { useEffect, useRef } from "react";
import { ui } from "../lib/ui";
import { fmtRange, googleCalendarUrl } from "../lib/dates";
import Text from "./Text";

export default function EventModal({ event, lang, onClose }) {
  const t = ui[lang];
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (event && d && !d.open) d.showModal();
    if (!event && d?.open) d.close();
  }, [event]);

  return (
    <dialog
      ref={ref}
      className="event-modal"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      {event && (
        <div className="event-modal-body">
          <button className="modal-close" onClick={() => ref.current.close()} aria-label={t.close}>
            ×
          </button>
          <span className={`tag tag-${event.type || "other"}`}>{t.eventTypes[event.type || "other"]}</span>
          <h2>{event.title?.[lang]}</h2>
          <dl>
            <dt>{t.when}</dt>
            <dd>{fmtRange(event, lang)}</dd>
            {(event.location || event.address) && (
              <>
                <dt>{t.where}</dt>
                <dd>
                  {event.location}
                  {event.address && (
                    <>
                      <br />
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          [event.location, event.address].filter(Boolean).join(", ")
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {event.address}
                      </a>
                    </>
                  )}
                </dd>
              </>
            )}
          </dl>
          <Text>{event.description?.[lang]}</Text>
          <div className="modal-actions">
            <a className="btn btn-ghost" href={googleCalendarUrl(event, lang)} target="_blank" rel="noreferrer">
              {t.addToCalendar}
            </a>
            {event.link && (
              <a className="btn" href={event.link} target="_blank" rel="noreferrer">
                {t.moreInfo}
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
