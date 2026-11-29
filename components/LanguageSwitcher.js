import { useEffect, useRef } from "react";
import Link from "next/link";

// Inline SVG flags (emoji flags don't render on Windows).
const Flag = ({ lang }) =>
  lang === "nl" ? (
    <svg className="flag" viewBox="0 0 9 6" aria-hidden="true">
      <rect width="9" height="6" fill="#21468B" />
      <rect width="9" height="4" fill="#fff" />
      <rect width="9" height="2" fill="#AE1C28" />
    </svg>
  ) : (
    <svg className="flag" viewBox="0 0 60 30" aria-hidden="true">
      <clipPath id="uk-clip">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#uk-clip)" stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "nl", label: "Nederlands" },
];

// Language dropdown. `hrefFor(code)` returns the current page in that language.
export default function LanguageSwitcher({ lang, hrefFor }) {
  const ref = useRef(null);
  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    const close = (e) => {
      const d = ref.current;
      if (!d?.open) return;
      if (e.type === "keydown" ? e.key === "Escape" : !d.contains(e.target)) d.open = false;
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="lang-menu">
      <summary aria-label={`Language: ${current.label}`}>
        <Flag lang={current.code} />
        <span className="lang-code">{current.code.toUpperCase()}</span>
        <span className="lang-caret" aria-hidden="true">▾</span>
      </summary>
      <ul role="menu">
        {LANGUAGES.map((l) => (
          <li key={l.code} role="none">
            <Link
              role="menuitem"
              href={hrefFor(l.code)}
              hrefLang={l.code}
              lang={l.code}
              aria-current={l.code === lang ? "true" : undefined}
              onClick={() => (ref.current.open = false)}
            >
              <Flag lang={l.code} />
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
