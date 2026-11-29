import Link from "next/link";
import Layout from "../../components/Layout";
import Text from "../../components/Text";
import PlanCards from "../../components/PlanCards";
import UpcomingEvents from "../../components/UpcomingEvents";
import { ui } from "../../lib/ui";
import { baseProps, getEvents, getPages, getPlans, langPaths } from "../../lib/content";

export default function Home({ lang, settings, home, plans, events }) {
  const t = ui[lang];
  return (
    <Layout lang={lang} settings={settings} description={home.heroText?.[lang]}>
      <section className="hero">
        <div className="container hero-inner">
          <h1>{home.heroTitle?.[lang]}</h1>
          <p className="lead">{home.heroText?.[lang]}</p>
          <div className="hero-actions">
            <Link className="btn" href={`/${lang}/subscribe/`}>{t.subscribeCta}</Link>
            <Link className="btn btn-ghost" href={`/${lang}/events/`}>{t.eventsCta}</Link>
          </div>
        </div>
      </section>

      <section className="section container narrow">
        <h2>{home.introTitle?.[lang]}</h2>
        <Text>{home.intro?.[lang]}</Text>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2>{t.howItWorks}</h2>
          <ol className="steps">
            {(home.steps || []).map((s, i) => (
              <li key={i}>
                <h3>{s.title?.[lang]}</h3>
                <p>{s.text?.[lang]}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section container">
        <h2>{t.plans}</h2>
        <PlanCards plans={plans} lang={lang} />
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2>{t.upcoming}</h2>
          <UpcomingEvents events={events} lang={lang} />
          <p>
            <Link href={`/${lang}/events/`}>{t.eventsCta} →</Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), home: getPages().home, plans: getPlans(), events: getEvents() },
});
