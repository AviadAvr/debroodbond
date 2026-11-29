// Cloudflare Pages Function: GET /api/session-status?session_id=cs_...
// Lets the thanks page check whether the Checkout Session actually succeeded
// (redirect-based methods like iDEAL also return to the site on failure).
import Stripe from "stripe";

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get("session_id");
  if (!id || !id.startsWith("cs_")) return Response.json({ error: "Missing session_id" }, { status: 400 });
  if (!env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "STRIPE_SECRET_KEY is not configured" }, { status: 500 });
  }

  const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
    apiVersion: "2026-11-18.endive",
    httpClient: Stripe.createFetchHttpClient(),
  });

  try {
    const session = await stripe.checkout.sessions.retrieve(id);
    return Response.json({
      status: session.status, // "open" | "complete" | "expired"
      payment_status: session.payment_status, // "paid" | "unpaid" | "no_payment_required"
    });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Session not found" }, { status: 404 });
  }
}
