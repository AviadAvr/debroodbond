import { useEffect, useState } from "react";
import Link from "next/link";
import Layout from "../../../components/Layout";
import { ui } from "../../../lib/ui";
import { baseProps, langPaths } from "../../../lib/content";
import { useDoc } from "../../../lib/live";

// Stripe returns here after checkout (return_url, with ?session_id=...).
// Redirect-based methods such as iDEAL also return here when the payment
// failed or was cancelled, so check the session before saying thank you.
export default function Thanks(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const [state, setState] = useState("loading"); // loading | success | processing | failed | unknown

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("session_id");
    if (!id) return setState("unknown");
    fetch(`/api/session-status?session_id=${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(({ status, payment_status }) => {
        if (status === "complete" && payment_status !== "unpaid") setState("success");
        else if (status === "complete") setState("processing"); // e.g. SEPA debit still clearing
        else setState("failed"); // "open" (payment failed/cancelled) or "expired"
      })
      .catch((err) => {
        console.error(err);
        setState("unknown");
      });
  }, []);

  const content = {
    loading: { title: t.thanksChecking, text: "" },
    success: { title: t.thanksTitle, text: t.thanksText },
    processing: { title: t.thanksTitle, text: t.thanksProcessing },
    failed: { title: t.paymentFailedTitle, text: t.paymentFailedText },
    unknown: { title: t.paymentUnknownTitle, text: t.paymentUnknownText },
  }[state];

  return (
    <Layout lang={lang} settings={settings} title={content.title}>
      <section className="section container narrow center">
        <h1>{content.title}</h1>
        {content.text && <p className="lead">{content.text}</p>}
        {state === "failed" ? (
          <Link className="btn" href={`/${lang}/subscribe/`}>{t.tryAgain}</Link>
        ) : state === "unknown" ? (
          <a className="btn" href={`mailto:${settings.email}`}>{settings.email}</a>
        ) : state !== "loading" ? (
          <Link className="btn" href={`/${lang}/`}>{t.backHome}</Link>
        ) : null}
      </section>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({ props: baseProps(params.lang) });
