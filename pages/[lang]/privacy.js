import Layout from "../../components/Layout";
import Text from "../../components/Text";
import { ui } from "../../lib/ui";
import { baseProps, getPages, langPaths } from "../../lib/content";

export default function Privacy({ lang, settings, page }) {
  const t = ui[lang];
  return (
    <Layout lang={lang} settings={settings} title={t.privacy}>
      <section className="section container narrow">
        <h1>{t.privacy}</h1>
        <Text>{page.body?.[lang]}</Text>
      </section>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), page: getPages().privacy },
});
