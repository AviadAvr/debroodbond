import { Html, Head, Main, NextScript } from "next/document";

export default function Document(props) {
  const lang = props.__NEXT_DATA__?.query?.lang === "nl" ? "nl" : "en";
  return (
    <Html lang={lang}>
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;600&display=swap"
          rel="stylesheet"
        />
        {/* Stripe.js must be loaded from js.stripe.com (never bundled). */}
        <script src="https://js.stripe.com/dahlia/stripe.js" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
