import { useRef } from "react";
import Text from "./Text";
import { ui } from "../lib/ui";
import { tf } from "../lib/live";

// Button + popup for the newsletter. The signup itself isn't connected yet:
// the popup shows the editable text from the contact page until a provider is chosen.
export default function NewsletterSignup({ lang, text }) {
  const t = ui[lang];
  const ref = useRef(null);
  const close = () => ref.current?.close();

  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={() => ref.current?.showModal()}>
        {t.newsletterButton}
      </button>
      <dialog ref={ref} className="event-modal" onClick={(e) => e.target === ref.current && close()}>
        <div className="event-modal-body">
          <button className="modal-close" onClick={close} aria-label={t.close}>
            ×
          </button>
          <h2>{t.newsletterTitle}</h2>
          {text?.[lang] ? <Text tina={tf(text, lang)}>{text[lang]}</Text> : <p>{t.newsletterSoon}</p>}
        </div>
      </dialog>
    </>
  );
}
