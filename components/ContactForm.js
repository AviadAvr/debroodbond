import { useState } from "react";
import { ui } from "../lib/ui";

const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

// Values are sent in English so every email is labelled the same way.
const REASONS = ["questions", "partnership", "supplier", "baker", "other"];
const REASON_EMAIL = {
  questions: "Questions & comments",
  partnership: "Social partnership",
  supplier: "(Prospective) supplier",
  baker: "Colleague baker or bakery",
  other: "Other",
};

// Contact form posting to Web3Forms (https://web3forms.com), which emails the
// submission to the address linked to the access key. Without a key it runs in
// dev mode and only logs the submission.
export default function ContactForm({ lang, siteName }) {
  const t = ui[lang];
  const [status, setStatus] = useState("idle"); // idle | sending | sent | dev | error

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return;
    delete data.botcheck;
    const reason = REASON_EMAIL[data.reason] || data.reason;
    const payload = { ...data, reason, phone: data.phone || "-" };
    setStatus("sending");

    if (!ACCESS_KEY) {
      console.info("[contact form, dev mode]", payload);
      setStatus("dev");
      form.reset();
      return;
    }
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `${siteName} – ${reason} (${lang})`,
          from_name: "Contact Inquiry",
          ...payload,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setStatus("sent");
      form.reset();
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <label>
        {t.name} *
        <input name="name" required autoComplete="name" placeholder={t.namePlaceholder} />
      </label>
      <label>
        {t.email} *
        <input name="email" type="email" required autoComplete="email" placeholder={t.emailPlaceholder} />
      </label>
      <label>
        <span>
          {t.phone} <span className="muted optional">({t.optional})</span>
        </span>
        <input name="phone" type="tel" autoComplete="tel" placeholder={t.phonePlaceholder} />
      </label>
      <label>
        {t.reason} *
        <select name="reason" required defaultValue="">
          <option value="" disabled>
            {t.reasonPlaceholder}
          </option>
          {REASONS.map((r) => (
            <option key={r} value={r}>
              {t.reasons[r]}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.message} *
        <textarea name="message" rows={6} required placeholder={t.messagePlaceholder} />
      </label>
      {/* Honeypot: hidden from people, bots fill it in */}
      <input type="checkbox" name="botcheck" className="hp" tabIndex={-1} autoComplete="off" />
      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? t.sending : t.send}
      </button>
      {status === "sent" && <p className="notice notice-ok">{t.sent}</p>}
      {status === "dev" && <p className="notice notice-warn">{t.devMode}</p>}
      {status === "error" && <p className="notice notice-error">{t.sendError}</p>}
    </form>
  );
}
