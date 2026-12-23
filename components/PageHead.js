import Text from "./Text";
import { tf } from "../lib/live";

// Page title plus the page's editable intro text.
export default function PageHead({ title, intro, lang }) {
  return (
    <section className="page-head">
      <div className="container narrow">
        <h1>{title}</h1>
        <Text className="lead" tina={tf(intro, lang)}>{intro?.[lang]}</Text>
      </div>
    </section>
  );
}
