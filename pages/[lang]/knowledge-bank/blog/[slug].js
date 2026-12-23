import Link from "next/link";
import Layout from "../../../../components/Layout";
import BlogPost from "../../../../components/BlogPost";
import { ui } from "../../../../lib/ui";
import { baseProps, getBlog, getPost, slugPaths } from "../../../../lib/content";
import { byDateDesc, useDoc, useList } from "../../../../lib/live";

export default function Post(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const doc = useDoc(props.post, "blog");
  const post = { ...doc, slug: doc._sys?.filename };
  const posts = useList(props.posts, "blog", byDateDesc);

  return (
    <Layout lang={lang} settings={settings} title={post.title?.[lang]} description={post.summary?.[lang]}>
      <section className="section container">
        <p>
          <Link href={`/${lang}/knowledge-bank/#blog`}>← {t.nav.blog}</Link>
        </p>
        <BlogPost post={post} posts={posts} lang={lang} heading="h1" />
      </section>
    </Layout>
  );
}

export const getStaticPaths = () => slugPaths("blog");
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), post: getPost(params.slug), posts: getBlog() },
});
