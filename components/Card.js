import Link from "next/link";
import { asset } from "../lib/site";

// Shared card: optional photo as a thumbnail on the left, content on the right.
// With `href` the whole card is a link.
export default function Card({ image, imageTina, href, tina, className = "", children }) {
  const cls = `card media-card${image ? " has-image" : ""} ${className}`.trim();
  const body = (
    <>
      {image && <img src={asset(image)} alt="" className="card-thumb" data-tina-field={imageTina} />}
      <div className="card-body">{children}</div>
    </>
  );
  return href ? (
    <Link href={href} className={`${cls} card-link`} data-tina-field={tina}>
      {body}
    </Link>
  ) : (
    <article className={cls} data-tina-field={tina}>
      {body}
    </article>
  );
}
