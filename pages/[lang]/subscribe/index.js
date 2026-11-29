import Layout from "../../../components/Layout";
import Text from "../../../components/Text";
import PlanCards from "../../../components/PlanCards";
import { ui } from "../../../lib/ui";
import { baseProps, getPages, getPlans, langPaths } from "../../../lib/content";

export default function Subscribe({ lang, settings, page, plans }) {
  const t = ui[lang];
  return (
    <Layout lang={lang} settings={settings} title={t.nav.subscribe}>
      <section className="page-head">
        <div className="container narrow">
          <h1>{t.plans}</h1>
          <Text className="lead">{page.intro?.[lang]}</Text>
        </div>
      </section>

      <section className="section container">
        <PlanCards plans={plans} lang={lang} />
        <p className="muted center">{t.securePayment}</p>
      </section>

      <section className="section section-alt">
        <div className="container two-col">
          <div>
            <h2>{t.pickup}</h2>
            <Text>{page.pickup?.[lang]}</Text>
          </div>
          <div className="card" id="manage">
            <h2>{t.manage}</h2>
            <Text>{page.manage?.[lang]}</Text>
            {settings.stripePortalUrl ? (
              <a className="btn" href={`${settings.stripePortalUrl}?locale=${lang}`} target="_blank">{t.manageCta}</a>
            ) : (
              <p className="notice notice-warn">
                {t.manageSoon} <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </p>
            )}
          </div>
        </div>
      </section>

      {page.faq?.length > 0 && (
        <section className="section container narrow">
          <h2>{t.faq}</h2>
          {page.faq.map((f, i) => (
            <details key={i} className="faq">
              <summary>{f.q?.[lang]}</summary>
              <Text>{f.a?.[lang]}</Text>
            </details>
          ))}
        </section>
      )}
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), page: getPages().subscribe, plans: getPlans() },
});
