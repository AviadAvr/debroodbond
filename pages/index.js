import { useEffect } from "react";
import Head from "next/head";

// English is the default language: "/" always opens /en/.
// Visitors switch with the language dropdown in the header.
export default function Root() {
  useEffect(() => {
    window.location.replace(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/en/`);
  }, []);
  return (
    <Head>
      <title>De Broodbond</title>
      <meta httpEquiv="refresh" content="0; url=/en/" />
      <link rel="canonical" href="/en/" />
    </Head>
  );
}
