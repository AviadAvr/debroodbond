import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { ui } from "../lib/ui";
import { tinaField } from "../lib/live";
import { asset } from "../lib/site";
import { NAV, navHref } from "../lib/nav";
import LanguageSwitcher from "./LanguageSwitcher";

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
        <link rel="icon" href={asset("/favicon.svg")} />
        <link rel="alternate" hrefLang={other} href={switchHref} />
      </Head>
      <header className="site-header">
        <div className="container header-inner">
          <Link href={`/${lang}/`} className="logo">
            <img src={asset("/logo.svg")} alt="" width="36" height="36" />
            <span>{settings.siteName}</span>
          </Link>
          <input type="checkbox" id="nav-toggle" className="nav-toggle" aria-label="Menu" />
          <label htmlFor="nav-toggle" className="nav-burger" aria-hidden="true">
            <span />
          </label>
          <nav className="nav">
            {NAV.map((item) => {
              const h = navHref(lang, item.path);
              const active = item.children ? current.startsWith(h) : current === h;
              if (!item.children) {
                return (
                  <Link key={item.key} href={h} className={active ? "active" : ""}>
                    {t.nav[item.key]}
                  </Link>
                );
              }
              return (
                <div key={item.key} className="nav-group">
                  <Link href={h} className={active ? "active" : ""} aria-haspopup="true">
                    {t.nav[item.key]} <span className="nav-caret" aria-hidden="true">▾</span>
                  </Link>
                  <ul className="subnav">
                    {item.children.map((c) => {
                      const ch = navHref(lang, c.path);
                      return (
                        <li key={c.key}>
                          <Link href={ch}>{t.nav[c.key]}</Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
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
