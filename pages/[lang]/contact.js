import Layout from "../../components/Layout";
import Text from "../../components/Text";
import ContactForm from "../../components/ContactForm";
import Map from "../../components/Map";
import { ui } from "../../lib/ui";
import { baseProps, getPages, langPaths } from "../../lib/content";

export default function Contact({ lang, settings, page }) {
  const t = ui[lang];
  return (
    <Layout lang={lang} settings={settings} title={t.nav.contact}>
      <section className="page-head">
        <div className="container narrow">
          <h1>{t.contactTitle}</h1>
          <Text className="lead">{page.intro?.[lang]}</Text>
        </div>
      </section>

      <section className="section container two-col">
        <ContactForm lang={lang} siteName={settings.siteName} />
        <div>
          <h2>{t.findUs}</h2>
          <p>
            {settings.address}
            <br />
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
            {settings.phone && (
              <>
                <br />
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a>
              </>
            )}
          </p>
          <Map
            lat={settings.lat}
            lng={settings.lng}
            address={settings.address}
            label={settings.siteName}
            recenterLabel={t.recenterMap}
            directionsLabel={t.directions}
          />
        </div>
      </section>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), page: getPages().contact },
});
