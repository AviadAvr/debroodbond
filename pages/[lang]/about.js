import Layout from "../../components/Layout";
import Text from "../../components/Text";
import { ui } from "../../lib/ui";
import { baseProps, getMembers, getPage, langPaths } from "../../lib/content";
import { byOrder, tf, tinaField, useDoc, useList } from "../../lib/live";

const initials = (name) =>
  name
    .replace(/\(.*\)/, "")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function About(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const about = useDoc(props.about, "aboutPage");
  const members = useList(props.members, "members", byOrder);

  return (
    <Layout lang={lang} settings={settings} title={t.nav.about}>
      <section className="page-head">
        <div className="container narrow">
          <h1>{t.nav.about}</h1>
          <Text className="lead" tina={tf(about.intro, lang)}>{about.intro?.[lang]}</Text>
        </div>
      </section>

      <section className="section container">
        <div className="two-col">
          <div className="card">
            <h2>{t.vision}</h2>
            <Text tina={tf(about.vision, lang)}>{about.vision?.[lang]}</Text>
          </div>
          <div className="card">
            <h2>{t.mission}</h2>
            <Text tina={tf(about.mission, lang)}>{about.mission?.[lang]}</Text>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2>{t.members}</h2>
          <div className="members">
            {members.map((m) => (
              <article key={m.slug} className="member" data-tina-field={tinaField(m)}>
                {m.photo ? (
                  <img src={m.photo} alt={m.name} className="member-photo" data-tina-field={tinaField(m, "photo")} />
                ) : (
                  <div className="member-photo member-initials" aria-hidden="true" data-tina-field={tinaField(m, "photo")}>
                    {initials(m.name)}
                  </div>
                )}
                <h3 data-tina-field={tinaField(m, "name")}>{m.name}</h3>
                <div className="muted" data-tina-field={tf(m.role, lang)}>{m.role?.[lang]}</div>
                <p data-tina-field={tf(m.bio, lang)}>{m.bio?.[lang]}</p>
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
  props: { ...baseProps(params.lang), about: getPage("about"), members: getMembers() },
});
