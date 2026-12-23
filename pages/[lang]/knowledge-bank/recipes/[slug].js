import Link from "next/link";
import Layout from "../../../../components/Layout";
import { asset } from "../../../../lib/site";
import Text from "../../../../components/Text";
import { ui } from "../../../../lib/ui";
import { baseProps, getRecipe, slugPaths } from "../../../../lib/content";
import { tf, tinaField, useDoc } from "../../../../lib/live";

export default function Recipe(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const r = useDoc(props.recipe, "recipes");
  const ingredients = (r.ingredients?.[lang] || "").split("\n").filter((l) => l.trim());

  return (
    <Layout lang={lang} settings={settings} title={r.title?.[lang]} description={r.summary?.[lang]}>
      <article className="section container narrow">
        <p>
          <Link href={`/${lang}/knowledge-bank/#recipes`}>← {t.nav.recipes}</Link>
        </p>
        <h1 data-tina-field={tf(r.title, lang)}>{r.title?.[lang]}</h1>
        <Text className="lead" tina={tf(r.summary, lang)}>{r.summary?.[lang]}</Text>
        {r.image && <img src={asset(r.image)} alt="" className="post-image" data-tina-field={tinaField(r, "image")} />}
        {ingredients.length > 0 && (
          <>
            <h2>{t.ingredients}</h2>
            <ul data-tina-field={tf(r.ingredients, lang)}>
              {ingredients.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </>
        )}
        {r.method?.[lang] && (
          <>
            <h2>{t.method}</h2>
            <Text tina={tf(r.method, lang)}>{r.method[lang]}</Text>
          </>
        )}
      </article>
    </Layout>
  );
}

export const getStaticPaths = () => slugPaths("recipes");
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), recipe: getRecipe(params.slug) },
});
