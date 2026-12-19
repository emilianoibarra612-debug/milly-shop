import { NextResponse } from "next/server";
export async function POST(request: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const price = process.env.STRIPE_TEST_PRICE_ID;
  const domain = process.env.STRIPE_TEST_DOMAIN;
  if (!key?.startsWith("sk_test_") || !price?.startsWith("price_") || !domain) {
    return NextResponse.json({error:"Sandbox checkout is not configured."},{status:503});
  }
  if (request.headers.get("origin") !== new URL(domain).origin) {
    return NextResponse.json({error:"Invalid origin."},{status:403});
  }
  const params = new URLSearchParams({
    ui_mode:"form",mode:"payment",billing_address_collection:"auto",
    "phone_number_collection[enabled]":"false","automatic_tax[enabled]":"false",
    submit_type:"auto",integration_identifier:"custom_embedded_web_0001",
    return_url:new URL("/stripe-test/return",domain).href+"?session_id={CHECKOUT_SESSION_ID}",
    "line_items[0][price]":price,"line_items[0][quantity]":"1"
  });
  try {
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions",{
      method:"POST",headers:{Authorization:"Bearer "+key,"Stripe-Version":"2026-03-25.dahlia","Content-Type":"application/x-www-form-urlencoded"},body:params
    });
    const session = await response.json();
    if (!response.ok || !session.client_secret || session.livemode !== false) throw new Error("Session failed");
    return NextResponse.json({client_secret:session.client_secret},{headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({error:"Unable to create sandbox session."},{status:502});
  }
}
