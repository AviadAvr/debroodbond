import Link from "next/link";
import { ui } from "../lib/ui";
import { tinaField, tf } from "../lib/live";

// The three monthly plans. Each button opens the embedded Stripe checkout
// (/<lang>/subscribe/checkout/?plan=<slug>); the slug maps to a Stripe Price
// in functions/api/create-checkout-session.js.
export default function PlanCards({ plans, lang }) {
  const t = ui[lang];
  return (
    <div className="plans">
      {plans.map((p) => (
        <article key={p.slug} className={`plan${p.featured ? " featured" : ""}`} data-tina-field={tinaField(p)}>
          {p.featured && <span className="plan-badge">{t.popular}</span>}
          <h3 data-tina-field={tf(p.title, lang)}>{p.title?.[lang]}</h3>
          <div className="plan-loaves">
            <strong data-tina-field={tinaField(p, "loaves")}>{p.loaves}</strong> {t.loavesPerMonth}
          </div>
          <div className="plan-price">
            <span data-tina-field={tinaField(p, "price")}>{p.price}</span> <span className="muted">{t.perMonth}</span>
          </div>
          <p data-tina-field={tf(p.description, lang)}>{p.description?.[lang]}</p>
          <Link className="btn" href={`/${lang}/subscribe/checkout/?plan=${p.slug}`}>
            {t.choose}
          </Link>
        </article>
      ))}
    </div>
  );
}
