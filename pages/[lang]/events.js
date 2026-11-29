import Layout from "../../components/Layout";
import Text from "../../components/Text";
import Calendar from "../../components/Calendar";
import UpcomingEvents from "../../components/UpcomingEvents";
import { ui } from "../../lib/ui";
import { baseProps, getEvents, getOutlets, getPages, langPaths } from "../../lib/content";

export default function Events({ lang, settings, page, events, outlets }) {
  const t = ui[lang];
  return (
    <Layout lang={lang} settings={settings} title={t.nav.events}>
      <section className="page-head">
        <div className="container narrow">
          <h1>{t.calendar}</h1>
          <Text className="lead">{page.intro?.[lang]}</Text>
        </div>
      </section>

      <section className="section container">
        <div className="events-layout">
          <Calendar events={events} lang={lang} />
          <aside>
            <h2>{t.upcoming}</h2>
            <UpcomingEvents events={events} lang={lang} limit={5} />
          </aside>
        </div>
      </section>

      <section className="section section-alt" id="where-to-buy">
        <div className="container">
          <h2>{t.whereToBuy}</h2>
          <Text>{page.whereToBuyIntro?.[lang]}</Text>
          <div className="outlets">
            {outlets.map((o) => (
              <article key={o.slug} className="card">
                <h3>{o.url ? <a href={o.url} target="_blank" rel="noreferrer">{o.name}</a> : o.name}</h3>
                <div>{o.address}</div>
                <div className="muted">{o.when?.[lang]}</div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), page: getPages().events, events: getEvents(), outlets: getOutlets() },
});
