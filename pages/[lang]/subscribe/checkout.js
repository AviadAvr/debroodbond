import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Layout from "../../../components/Layout";
import { ui } from "../../../lib/ui";
import { baseProps, getPlans, langPaths } from "../../../lib/content";
import { byOrder, useDoc, useList } from "../../../lib/live";

const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

const appearance = {
  theme: "stripe",
  labels: "auto",
  inputs: "spaced",
  variables: {
    borderRadius: "4px",
    colorBackground: "#ffffff",
    colorDanger: "#df1b41",
    colorPrimary: "#0570de",
    colorSuccess: "#00c853",
    colorText: "#30313d",
    fontFamily: "default",
    fontSizeBase: "16px",
    spacingUnit: "4px",
  },
};

// Embedded Stripe payment form for one plan: /<lang>/subscribe/checkout/?plan=<slug>
export default function Checkout(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const plans = useList(props.plans, "plans", byOrder);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");
  const mounted = useRef(false);

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("plan");
    const p = plans.find((x) => x.slug === slug);
    if (!p) return setError(t.checkoutUnknownPlan);
    setPlan(p);
    if (mounted.current) return;
    mounted.current = true;

    if (!PUBLISHABLE_KEY || !window.Stripe) return setError(t.checkoutUnavailable);
    const stripe = window.Stripe(PUBLISHABLE_KEY, { locale: lang });

    const clientSecret = fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: p.slug, lang }),
    })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => json.client_secret);
    clientSecret.catch((err) => {
      console.error(err);
      setError(t.checkoutUnavailable);
    });

    (async () => {
      try {
        const checkout = stripe.initCheckoutFormSdk({ clientSecret, appearance });
        const form = checkout.createForm({ layout: "expanded" });
        form.mount("#checkout-form");

        const loadActionsResult = await checkout.loadActions();
        if (loadActionsResult.type === "success") {
          form.on("confirm", async (event) => {
            try {
              await loadActionsResult.actions.confirm({ formConfirmEvent: event });
            } catch (err) {
              console.error("Payment confirmation error:", err);
            }
          });
        }
      } catch (err) {
        console.error(err);
        setError(t.checkoutUnavailable);
      }
    })();
  }, [plans, lang, t]);

  return (
    <Layout lang={lang} settings={settings} title={t.checkoutTitle}>
      <section className="section container narrow">
        <p>
          <Link href={`/${lang}/subscribe/`}>← {t.nav.subscribe}</Link>
        </p>
        <h1>{t.checkoutTitle}</h1>
        {plan && (
          <div className="card checkout-summary">
            <strong>
              {plan.title?.[lang]} · {plan.loaves} {t.loavesPerMonth}
            </strong>
            <span>
              {plan.price} <span className="muted">{t.perMonth}</span>
            </span>
          </div>
        )}
        {error ? (
          <p className="notice notice-error">
            {error} <a href={`mailto:${settings.email}`}>{settings.email}</a>
          </p>
        ) : (
          <div id="checkout-form" className="checkout-form" />
        )}
        <p className="muted">{t.securePayment}</p>
      </section>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), plans: getPlans() },
});
