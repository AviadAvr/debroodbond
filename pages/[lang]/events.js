import Layout from "../../components/Layout";
import Text from "../../components/Text";
import Calendar from "../../components/Calendar";
import UpcomingEvents from "../../components/UpcomingEvents";
import { ui } from "../../lib/ui";
import { baseProps, getEvents, getOutlets, getPage, langPaths } from "../../lib/content";
import { byOrder, byStart, tf, tinaField, useDoc, useList } from "../../lib/live";

export default function Events(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const page = useDoc(props.page, "eventsPage");
  const events = useList(props.events, "events", byStart);
  const outlets = useList(props.outlets, "outlets", byOrder);

  return (
    <Layout lang={lang} settings={settings} title={t.nav.events}>
      <section className="page-head">
        <div className="container narrow">
          <h1>{t.calendar}</h1>
          <Text className="lead" tina={tf(page.intro, lang)}>{page.intro?.[lang]}</Text>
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
          <Text tina={tf(page.whereToBuyIntro, lang)}>{page.whereToBuyIntro?.[lang]}</Text>
          <div className="outlets">
            {outlets.map((o) => (
              <article key={o.slug} className="card" data-tina-field={tinaField(o)}>
                <h3 data-tina-field={tinaField(o, "name")}>
                  {o.url ? <a href={o.url} target="_blank" rel="noreferrer">{o.name}</a> : o.name}
                </h3>
                <div data-tina-field={tinaField(o, "address")}>{o.address}</div>
                <div className="muted" data-tina-field={tf(o.when, lang)}>{o.when?.[lang]}</div>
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
  props: { ...baseProps(params.lang), page: getPage("events"), events: getEvents(), outlets: getOutlets() },
});
