import Layout from "../../components/Layout";
import Text from "../../components/Text";
import ContactForm from "../../components/ContactForm";
import NewsletterSignup from "../../components/NewsletterSignup";
import Map from "../../components/Map";
import { ui } from "../../lib/ui";
import { baseProps, getPage, langPaths } from "../../lib/content";
import { tf, tinaField, useDoc } from "../../lib/live";

export default function Contact(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const page = useDoc(props.page, "contactPage");

  return (
    <Layout lang={lang} settings={settings} title={t.nav.contact}>
      <section className="page-head">
        <div className="container narrow">
          <h1>{t.contactTitle}</h1>
          <Text className="lead" tina={tf(page.intro, lang)}>{page.intro?.[lang]}</Text>
        </div>
      </section>

      <div className="container newsletter-bar">
        <NewsletterSignup lang={lang} text={page.newsletter} />
      </div>

      <section className="section container two-col">
        <ContactForm lang={lang} siteName={settings.siteName} />
        <div>
          <h2>{t.findUs}</h2>
          <p>
            <span data-tina-field={tinaField(settings, "address")}>{settings.address}</span>
            <br />
            <a href={`mailto:${settings.email}`} data-tina-field={tinaField(settings, "email")}>{settings.email}</a>
            {settings.phone && (
              <>
                <br />
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} data-tina-field={tinaField(settings, "phone")}>
                  {settings.phone}
                </a>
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
  props: { ...baseProps(params.lang), page: getPage("contact") },
});
