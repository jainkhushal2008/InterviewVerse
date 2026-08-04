import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createServiceClient } from "@/lib/supabase/server";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-10-28.acacia" as any })
  : null;

/**
 * Architecture-ready Stripe webhook handler. To activate:
 * 1. Create your Products/Prices in the Stripe Dashboard for Pro/Premium/Enterprise
 * 2. Add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to your environment
 * 3. Point a Stripe webhook endpoint at POST /api/stripe/webhook
 * 4. Map your actual Stripe price IDs to subscription_tier below
 */
const PRICE_TO_TIER: Record<string, "pro" | "premium" | "enterprise"> = {
  // "price_XXXXXXXXXXXX": "pro",
  // "price_YYYYYYYYYYYY": "premium",
};

export async function POST(req: NextRequest) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe is not configured yet" }, { status: 501 });
  }

  const body = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const service = createServiceClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;
      const priceId = session.line_items?.data?.[0]?.price?.id;
      const tier = priceId ? PRICE_TO_TIER[priceId] : undefined;
      if (userId && tier) {
        await service.from("subscriptions").update({
          tier, status: "active", provider: "stripe",
          provider_customer_id: session.customer as string,
          provider_subscription_id: session.subscription as string,
        }).eq("user_id", userId);
      }
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await service.from("subscriptions").update({ tier: "free", status: "canceled" })
        .eq("provider_subscription_id", sub.id);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
