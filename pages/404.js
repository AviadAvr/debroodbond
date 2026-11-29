import Link from "next/link";
import Head from "next/head";

export default function NotFound() {
  return (
    <main className="container section" style={{ textAlign: "center" }}>
      <Head>
        <title>404 · De Broodbond</title>
      </Head>
      <h1>404</h1>
      <p>This page doesn't exist. · Deze pagina bestaat niet.</p>
      <p>
        <Link href="/en/">English</Link> · <Link href="/nl/">Nederlands</Link>
      </p>
    </main>
  );
}
