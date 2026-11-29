import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { ui } from "../lib/ui";
import { tinaField } from "../lib/live";
import LanguageSwitcher from "./LanguageSwitcher";

const NAV = ["home", "about", "events", "subscribe", "contact"];
const href = (lang, key) => (key === "home" ? `/${lang}/` : `/${lang}/${key}/`);

export default function Layout({ lang, settings, title, description, children }) {
  const t = ui[lang];
  const router = useRouter();
  const other = lang === "nl" ? "en" : "nl";
  const current = router.asPath.split(/[?#]/)[0];
  const hrefFor = (code) => current.replace(/^\/(nl|en)(\/|$)/, `/${code}/`);
  const switchHref = hrefFor(other);
  const pageTitle = title ? `${title} · ${settings.siteName}` : settings.siteName;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        {description && <meta name="description" content={description} />}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" />
        <link rel="alternate" hrefLang={other} href={switchHref} />
      </Head>
      <header className="site-header">
        <div className="container header-inner">
          <Link href={`/${lang}/`} className="logo">
            <img src="/logo.svg" alt="" width="36" height="36" />
            <span>{settings.siteName}</span>
          </Link>
          <input type="checkbox" id="nav-toggle" className="nav-toggle" aria-label="Menu" />
          <label htmlFor="nav-toggle" className="nav-burger" aria-hidden="true">
            <span />
          </label>
          <nav className="nav">
            {NAV.map((key) => {
              const h = href(lang, key);
              return (
                <Link key={key} href={h} className={current === h ? "active" : ""}>
                  {t.nav[key]}
                </Link>
              );
            })}
            <LanguageSwitcher lang={lang} hrefFor={hrefFor} />
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong data-tina-field={tinaField(settings, "siteName")}>{settings.siteName}</strong>
            <br />
            <span data-tina-field={tinaField(settings, "address")}>{settings.address}</span>
          </div>
          <div>
            <a href={`mailto:${settings.email}`} data-tina-field={tinaField(settings, "email")}>{settings.email}</a>
            {settings.instagram && (
              <>
                <br />
                <a href={settings.instagram} target="_blank" rel="noreferrer" data-tina-field={tinaField(settings, "instagram")}>Instagram</a>
              </>
            )}
          </div>
          <div>
            <Link href={`/${lang}/privacy/`}>{t.privacy}</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
