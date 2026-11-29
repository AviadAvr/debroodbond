import Layout from "../../../components/Layout";
import Text from "../../../components/Text";
import PlanCards from "../../../components/PlanCards";
import { ui } from "../../../lib/ui";
import { baseProps, getPage, getPlans, langPaths } from "../../../lib/content";
import { byOrder, tf, tinaField, useDoc, useList } from "../../../lib/live";

export default function Subscribe(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const page = useDoc(props.page, "subscribePage");
  const plans = useList(props.plans, "plans", byOrder);

  return (
    <Layout lang={lang} settings={settings} title={t.nav.subscribe}>
      <section className="page-head">
        <div className="container narrow">
          <h1>{t.plans}</h1>
          <Text className="lead" tina={tf(page.intro, lang)}>{page.intro?.[lang]}</Text>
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
            <Text tina={tf(page.pickup, lang)}>{page.pickup?.[lang]}</Text>
          </div>
          <div className="card" id="manage">
            <h2>{t.manage}</h2>
            <Text tina={tf(page.manage, lang)}>{page.manage?.[lang]}</Text>
            {settings.stripePortalUrl ? (
              <a
                className="btn"
                href={`${settings.stripePortalUrl}?locale=${lang}`}
                data-tina-field={tinaField(settings, "stripePortalUrl")}
              >
                {t.manageCta}
              </a>
            ) : (
              <p className="notice notice-warn" data-tina-field={tinaField(settings, "stripePortalUrl")}>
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
            <details key={i} className="faq" data-tina-field={tinaField(f)}>
              <summary data-tina-field={tf(f.q, lang)}>{f.q?.[lang]}</summary>
              <Text tina={tf(f.a, lang)}>{f.a?.[lang]}</Text>
            </details>
          ))}
        </section>
      )}
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), page: getPage("subscribe"), plans: getPlans() },
});
