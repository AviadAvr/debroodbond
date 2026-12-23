import Link from "next/link";
import Card from "../../../components/Card";
import Layout from "../../../components/Layout";
import PageHead from "../../../components/PageHead";
import PageSection from "../../../components/PageSection";
import BlogPost from "../../../components/BlogPost";
import Text from "../../../components/Text";
import { ui } from "../../../lib/ui";
import { baseProps, getBlog, getPage, getProjects, getRecipes, getResources, langPaths } from "../../../lib/content";
import { byDateDesc, byTitle, tf, tinaField, useDoc, useList } from "../../../lib/live";

export default function KnowledgeBank(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const page = useDoc(props.page, "knowledgeBankPage");
  const recipes = useList(props.recipes, "recipes", byTitle);
  const resources = useList(props.resources, "resources", byTitle);
  const projects = useList(props.projects, "projects", byTitle);
  const posts = useList(props.posts, "blog", byDateDesc);
  const empty = <p className="muted">{t.noItems}</p>;

  return (
    <Layout lang={lang} settings={settings} title={t.nav.knowledgeBank}>
      <PageHead title={t.nav.knowledgeBank} intro={page.intro} lang={lang} />

      <PageSection id="recipes" title={t.nav.recipes} intro={page.recipesIntro} lang={lang}>
        {recipes.length ? (
          <div className="card-grid">
            {recipes.map((r) => (
              <Card
                key={r.slug}
                href={`/${lang}/knowledge-bank/recipes/${r.slug}/`}
                image={r.image}
                tina={tinaField(r)}
              >
                <h3 data-tina-field={tf(r.title, lang)}>{r.title?.[lang]}</h3>
                <p data-tina-field={tf(r.summary, lang)}>{r.summary?.[lang]}</p>
              </Card>
            ))}
          </div>
        ) : (
          empty
        )}
      </PageSection>

      <PageSection id="cooperation" title={t.nav.cooperation} intro={page.cooperationIntro} lang={lang} alt>
        {resources.length ? (
          <div className="card-grid">
            {resources.map((r) => (
              <Card key={r.slug} tina={tinaField(r)}>
                {r.type && (
                  <span className="tag" data-tina-field={tinaField(r, "type")}>{t.resourceTypes[r.type] || r.type}</span>
                )}
                <h3 data-tina-field={tf(r.title, lang)}>
                  {r.url ? <a href={r.url} target="_blank" rel="noreferrer">{r.title?.[lang]}</a> : r.title?.[lang]}
                </h3>
                <Text tina={tf(r.description, lang)}>{r.description?.[lang]}</Text>
              </Card>
            ))}
          </div>
        ) : (
          empty
        )}
      </PageSection>

      <PageSection id="projects" title={t.nav.projects} intro={page.projectsIntro} lang={lang}>
        {projects.length ? (
          <div className="card-grid">
            {projects.map((p) => (
              <Card key={p.slug} tina={tinaField(p)} image={p.image} imageTina={tinaField(p, "image")}>
                <h3 data-tina-field={tinaField(p, "name")}>{p.name}</h3>
                {p.location && <div className="muted" data-tina-field={tinaField(p, "location")}>{p.location}</div>}
                <Text tina={tf(p.description, lang)}>{p.description?.[lang]}</Text>
                {p.url && (
                  <a href={p.url} target="_blank" rel="noreferrer" data-tina-field={tinaField(p, "url")}>
                    {t.visitWebsite} →
                  </a>
                )}
              </Card>
            ))}
          </div>
        ) : (
          empty
        )}
      </PageSection>

      {/* Newest post as a card, with the list of the other posts next to it */}
      <PageSection id="blog" title={t.nav.blog} intro={page.blogIntro} lang={lang} alt>
        <BlogPost card post={posts[0]} posts={posts} lang={lang} />
      </PageSection>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: {
    ...baseProps(params.lang),
    page: getPage("knowledgeBank"),
    recipes: getRecipes(),
    resources: getResources(),
    projects: getProjects(),
    posts: getBlog(),
  },
});
