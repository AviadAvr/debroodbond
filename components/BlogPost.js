import Link from "next/link";
import Card from "./Card";
import { asset } from "../lib/site";
import Text from "./Text";
import { ui } from "../lib/ui";
import { fmtDate } from "../lib/dates";
import { tf, tinaField } from "../lib/live";

export const postDate = (post, lang) =>
  post.date ? fmtDate(post.date, lang, { weekday: undefined, year: "numeric" }) : "";

const postHref = (lang, slug) => `/${lang}/knowledge-bank/blog/${slug}/`;

// A post next to the list of the other posts (the shown post is left out of the list).
// card: summary card with a "read more" link (blog section); otherwise the full text (post page).
export default function BlogPost({ post, posts, lang, card = false, heading: H = "h3" }) {
  const t = ui[lang];
  const others = posts.filter((p) => !post || p.slug !== post.slug);
  const Wrap = card ? Card : "article";
  const wrapProps = card
    ? { image: post?.image, imageTina: post && tinaField(post, "image"), tina: post && tinaField(post), className: "blog-card" }
    : { "data-tina-field": post && tinaField(post) };

  return (
    <div className="blog-layout">
      {post ? (
        <Wrap {...wrapProps}>
          {!card && post.image && (
            <img src={asset(post.image)} alt="" className="post-image" data-tina-field={tinaField(post, "image")} />
          )}
          <H data-tina-field={tf(post.title, lang)}>{post.title?.[lang]}</H>
          <div className="meta">
            <span data-tina-field={tinaField(post, "date")}>{postDate(post, lang)}</span>
            {post.author && (
              <span data-tina-field={tinaField(post, "author")}> · {t.by} {post.author}</span>
            )}
          </div>
          {card ? (
            <>
              <Text tina={tf(post.summary, lang)}>{post.summary?.[lang]}</Text>
              <Link className="btn btn-ghost" href={postHref(lang, post.slug)}>{t.readMore}</Link>
            </>
          ) : (
            <Text tina={tf(post.body, lang)}>{post.body?.[lang]}</Text>
          )}
        </Wrap>
      ) : (
        <p className="muted">{t.noItems}</p>
      )}
      {others.length > 0 && (
        <aside>
          <h3>{card ? t.olderPosts : t.otherPosts}</h3>
          <ul className="post-list">
            {others.map((p) => (
              <li key={p.slug}>
                <Link href={postHref(lang, p.slug)}>
                  {p.title?.[lang]}
                  <span className="muted">{postDate(p, lang)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
