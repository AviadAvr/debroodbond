import Text from "./Text";
import { tf } from "../lib/live";

// One section of a tab page, with an anchor (`id`) the header menu links to.
export default function PageSection({ id, title, intro, lang, alt, narrow, children }) {
  return (
    <section id={id} className={`section anchor${alt ? " section-alt" : ""}`}>
      <div className={`container${narrow ? " narrow" : ""}`}>
        <h2>{title}</h2>
        <Text className="lead" tina={tf(intro, lang)}>{intro?.[lang]}</Text>
        {children}
      </div>
    </section>
  );
}
