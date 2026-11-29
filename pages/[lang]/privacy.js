import Layout from "../../components/Layout";
import Text from "../../components/Text";
import { ui } from "../../lib/ui";
import { baseProps, getPage, langPaths } from "../../lib/content";
import { tf, useDoc } from "../../lib/live";

export default function Privacy(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const page = useDoc(props.page, "privacyPage");

  return (
    <Layout lang={lang} settings={settings} title={t.privacy}>
      <section className="section container narrow">
        <h1>{t.privacy}</h1>
        <Text tina={tf(page.body, lang)}>{page.body?.[lang]}</Text>
      </section>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), page: getPage("privacy") },
});
