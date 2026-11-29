import Layout from "../../components/Layout";
import Text from "../../components/Text";
import { ui } from "../../lib/ui";
import { baseProps, getMembers, getPages, langPaths } from "../../lib/content";

const initials = (name) =>
  name
    .replace(/\(.*\)/, "")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function About({ lang, settings, about, members }) {
  const t = ui[lang];
  return (
    <Layout lang={lang} settings={settings} title={t.nav.about}>
      <section className="page-head">
        <div className="container narrow">
          <h1>{t.nav.about}</h1>
          <Text className="lead">{about.intro?.[lang]}</Text>
        </div>
      </section>

      <section className="section container">
        <div className="two-col">
          <div className="card">
            <h2>{t.vision}</h2>
            <Text>{about.vision?.[lang]}</Text>
          </div>
          <div className="card">
            <h2>{t.mission}</h2>
            <Text>{about.mission?.[lang]}</Text>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2>{t.members}</h2>
          <div className="members">
            {members.map((m) => (
              <article key={m.slug} className="member">
                {m.photo ? (
                  <img src={m.photo} alt={m.name} className="member-photo" />
                ) : (
                  <div className="member-photo member-initials" aria-hidden="true">{initials(m.name)}</div>
                )}
                <h3>{m.name}</h3>
                <div className="muted">{m.role?.[lang]}</div>
                <p>{m.bio?.[lang]}</p>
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
  props: { ...baseProps(params.lang), about: getPages().about, members: getMembers() },
});
