const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter signup endpoint.
 * TODO (before launch): forward `email` to your provider — Klaviyo, Mailchimp,
 * Shopify Customers, Resend Audiences, etc. Until then it only validates.
 */
export async function POST(request: Request) {
  let body: { email?: unknown } = {};
  try {
    const data: unknown = await request.json();
    if (data === null || typeof data !== "object") throw new TypeError("Not a form");
    body = data as typeof body;
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!EMAIL.test(email) || email.length > 254) {
    return Response.json({ ok: false, error: "Enter a valid email address." }, { status: 422 });
  }

  return Response.json({ ok: true });
}
