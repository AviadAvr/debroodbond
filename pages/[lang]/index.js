import Link from "next/link";
import Layout from "../../components/Layout";
import Text from "../../components/Text";
import PlanCards from "../../components/PlanCards";
import UpcomingEvents from "../../components/UpcomingEvents";
import { ui } from "../../lib/ui";
import { baseProps, getEvents, getPage, getPlans, langPaths } from "../../lib/content";
import { byOrder, byStart, tf, tinaField, useDoc, useList } from "../../lib/live";

export default function Home(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const home = useDoc(props.home, "homePage");
  const plans = useList(props.plans, "plans", byOrder);
  const events = useList(props.events, "events", byStart);

  return (
    <Layout lang={lang} settings={settings} description={home.heroText?.[lang]}>
      <section className="hero">
        <div className="container hero-inner">
          <h1 data-tina-field={tf(home.heroTitle, lang)}>{home.heroTitle?.[lang]}</h1>
          <p className="lead" data-tina-field={tf(home.heroText, lang)}>{home.heroText?.[lang]}</p>
          <div className="hero-actions">
            <Link className="btn" href={`/${lang}/subscribe/`}>{t.subscribeCta}</Link>
            <Link className="btn btn-ghost" href={`/${lang}/events/`}>{t.eventsCta}</Link>
          </div>
        </div>
      </section>

      <section className="section container narrow">
        <h2 data-tina-field={tf(home.introTitle, lang)}>{home.introTitle?.[lang]}</h2>
        <Text tina={tf(home.intro, lang)}>{home.intro?.[lang]}</Text>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2>{t.howItWorks}</h2>
          <ol className="steps">
            {(home.steps || []).map((s, i) => (
              <li key={i} data-tina-field={tinaField(s)}>
                <h3 data-tina-field={tf(s.title, lang)}>{s.title?.[lang]}</h3>
                <p data-tina-field={tf(s.text, lang)}>{s.text?.[lang]}</p>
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
  props: { ...baseProps(params.lang), home: getPage("home"), plans: getPlans(), events: getEvents() },
});
