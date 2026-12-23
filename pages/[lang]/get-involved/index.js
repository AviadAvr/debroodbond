import Link from "next/link";
import Card from "../../../components/Card";
import Layout from "../../../components/Layout";
import PageHead from "../../../components/PageHead";
import PageSection from "../../../components/PageSection";
import Text from "../../../components/Text";
import { ui } from "../../../lib/ui";
import { fmtDate } from "../../../lib/dates";
import { baseProps, getPage, getVacancies, langPaths } from "../../../lib/content";
import { byTitle, tf, tinaField, useDoc, useList } from "../../../lib/live";

export default function GetInvolved(props) {
  const { lang } = props;
  const t = ui[lang];
  const settings = useDoc(props.settings, "settings");
  const page = useDoc(props.page, "getInvolvedPage");
  const vacancies = useList(props.vacancies, "vacancies", byTitle).filter((v) => v.open);
  const contact = `/${lang}/contact/`;

  return (
    <Layout lang={lang} settings={settings} title={t.nav.getInvolved}>
      <PageHead title={t.nav.getInvolved} intro={page.intro} lang={lang} />

      <PageSection id="volunteer" title={t.nav.volunteer} intro={page.volunteerIntro} lang={lang} narrow>
        <Text tina={tf(page.volunteerBody, lang)}>{page.volunteerBody?.[lang]}</Text>
        <Link className="btn" href={contact}>{t.volunteerCta}</Link>
      </PageSection>

      <PageSection id="vacancies" title={t.nav.vacancies} intro={page.vacanciesIntro} lang={lang} alt narrow>
        {vacancies.length ? (
          <div className="stack">
            {vacancies.map((v) => (
              <Card key={v.slug} tina={tinaField(v)}>
                <h3 data-tina-field={tf(v.title, lang)}>{v.title?.[lang]}</h3>
                <div className="meta">
                  {v.hours?.[lang] && (
                    <span data-tina-field={tf(v.hours, lang)}>{t.vacancyHours}: {v.hours[lang]}</span>
                  )}
                  {v.hours?.[lang] && v.deadline && " · "}
                  {v.deadline && (
                    <span data-tina-field={tinaField(v, "deadline")}>
                      {t.vacancyDeadline} {fmtDate(v.deadline, lang, { year: "numeric" })}
                    </span>
                  )}
                </div>
                <Text tina={tf(v.description, lang)}>{v.description?.[lang]}</Text>
                <Link className="btn btn-ghost" href={contact}>{t.applyCta}</Link>
              </Card>
            ))}
          </div>
        ) : (
          <p className="muted">{t.noVacancies}</p>
        )}
      </PageSection>

      <PageSection id="subscription" title={t.nav.getSubscription} intro={page.subscriptionText} lang={lang} narrow>
        <Link className="btn" href={`/${lang}/subscribe/`}>{t.subscriptionCta}</Link>
      </PageSection>
    </Layout>
  );
}

export const getStaticPaths = langPaths;
export const getStaticProps = ({ params }) => ({
  props: { ...baseProps(params.lang), page: getPage("getInvolved"), vacancies: getVacancies() },
});
