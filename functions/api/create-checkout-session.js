// Cloudflare Pages Function: POST /api/create-checkout-session
// Creates a Stripe Checkout Session for the embedded payment form and returns
// its client secret. Body: { "plan": "<plan slug>", "lang": "nl" | "en" }.
import Stripe from "stripe";

// TODO: replace with the real monthly Price IDs from the Stripe Dashboard.
// Keys are the plan slugs (file names in content/plans/).
const PRICES = {
  "5-loaves": "price_1Uh3caF03TbPGPgEkatUi34S",
  "10-loaves": "price_1Uh3dgF03TbPGPgE9X5t00Dt",
  "15-loaves": "price_1Uh6O9F03TbPGPgEmW1EsHNQ",
};

export async function onRequestPost({ request, env }) {
  const { plan, lang } = await request.json().catch(() => ({}));
  const price = PRICES[plan];
  if (!price) return Response.json({ error: "Unknown plan" }, { status: 400 });
  if (!price.startsWith("price_")) {
    console.error(`PRICES["${plan}"] must be a Stripe Price ID (price_...), got "${price}"`);
    return Response.json({ error: "Price not configured" }, { status: 500 });
  }
  if (!env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "STRIPE_SECRET_KEY is not configured" }, { status: 500 });
  }

  const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
    apiVersion: "2026-11-18.endive",
    httpClient: Stripe.createFetchHttpClient(),
  });

  const origin = new URL(request.url).origin;
  const locale = lang === "en" ? "en" : "nl";

  const session = await stripe.checkout.sessions.create({
    ui_mode: "form",
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    billing_address_collection: "auto",
    phone_number_collection: { enabled: false },
    automatic_tax: { enabled: false },
    payment_method_collection: "always",
    submit_type: "auto",
    integration_identifier: "custom_embedded_web_0001",
    return_url: `${origin}/${locale}/subscribe/thanks/?session_id={CHECKOUT_SESSION_ID}`,
  });

  return Response.json({ client_secret: session.client_secret });
}
