import { useState } from "react";
import { ui } from "../lib/ui";

const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

// Contact form posting to Web3Forms (https://web3forms.com), which emails the
// submission to the address linked to the access key. Without a key it runs in
// dev mode and only logs the submission.
export default function ContactForm({ lang, siteName }) {
  const t = ui[lang];
  const [status, setStatus] = useState("idle"); // idle | sending | sent | dev | error

  const onSubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (data.botcheck) return;
    setStatus("sending");

    if (!ACCESS_KEY) {
      console.info("[contact form, dev mode]", data);
      setStatus("dev");
      e.currentTarget.reset();
      return;
    }
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `${siteName} – contactformulier (${lang})`,
          from_name: siteName,
          ...data,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setStatus("sent");
      e.target.reset();
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <label>
        {t.name}
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        {t.email}
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        {t.message}
        <textarea name="message" rows={6} required />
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
