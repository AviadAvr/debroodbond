import Card from "../../../components/Card";
import { asset } from "../../../lib/site";
import Layout from "../../../components/Layout";
import PageHead from "../../../components/PageHead";
import PageSection from "../../../components/PageSection";
import Text from "../../../components/Text";
import { ui } from "../../../lib/ui";
import { baseProps, getMembers, getPage, langPaths } from "../../../lib/content";
import { byOrder, tf, tinaField, useDoc, useList } from "../../../lib/live";

const initials = (name) =>
  name
    .replace(/\(.*\)/, "")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function WhoWeAre(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const page = useDoc(props.page, "whoWeArePage");
  const members = useList(props.members, "members", byOrder);
  const photos = (page.gallery || []).filter((g) => g?.image);
  const partners = page.partners || [];

  return (
    <Layout lang={lang} settings={settings} title={t.nav.whoWeAre}>
      <PageHead title={t.nav.whoWeAre} intro={page.intro} lang={lang} />

      <PageSection id="team" title={t.nav.team} intro={page.teamIntro} lang={lang}>
        <div className="members">
          {members.map((m) => (
            <article key={m.slug} className="member" data-tina-field={tinaField(m)}>
              {m.photo ? (
                <img src={asset(m.photo)} alt={m.name} className="member-photo" data-tina-field={tinaField(m, "photo")} />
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
      </PageSection>

      <PageSection id="products" title={t.nav.products} intro={page.productsIntro} lang={lang} alt>
        {photos.length > 0 && (
          <div className="gallery">
            {photos.map((g, i) => (
              <figure key={i} data-tina-field={tinaField(g)}>
                <img src={asset(g.image)} alt={g.caption?.[lang] || ""} data-tina-field={tinaField(g, "image")} />
                {g.caption?.[lang] && <figcaption data-tina-field={tf(g.caption, lang)}>{g.caption[lang]}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </PageSection>

      <PageSection id="mission-vision" title={t.nav.missionVision} intro={page.missionIntro} lang={lang}>
        <div className="two-col">
          <div className="card">
            <h3>{t.mission}</h3>
            <Text tina={tf(page.mission, lang)}>{page.mission?.[lang]}</Text>
          </div>
          <div className="card">
            <h3>{t.vision}</h3>
            <Text tina={tf(page.vision, lang)}>{page.vision?.[lang]}</Text>
          </div>
        </div>
      </PageSection>

      <PageSection id="ecosystem" title={t.nav.ecosystem} intro={page.ecosystemIntro} lang={lang} alt>
        {partners.length > 0 && (
          <div className="card-grid">
            {partners.map((p, i) => (
              <Card key={i} tina={tinaField(p)}>
                <h3 data-tina-field={tinaField(p, "name")}>
                  {p.url ? <a href={p.url} target="_blank" rel="noreferrer">{p.name}</a> : p.name}
                </h3>
                <Text tina={tf(p.description, lang)}>{p.description?.[lang]}</Text>
              </Card>
            ))}
          </div>
        )}
      </PageSection>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), page: getPage("whoWeAre"), members: getMembers() },
});
