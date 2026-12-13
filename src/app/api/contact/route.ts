const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TOPICS = ["order", "shipping", "returns", "sizing", "wholesale", "press", "other"];

/**
 * Contact form endpoint.
 * TODO (before launch): deliver the message — Resend, Postmark, SendGrid, a
 * helpdesk API (Zendesk, Gorgias), or Slack webhook. Until then it only validates.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    const data: unknown = await request.json();
    if (data === null || typeof data !== "object") throw new TypeError("Not a form");
    body = data as typeof body;
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const str = (k: string) => (typeof body[k] === "string" ? (body[k] as string).trim() : "");
  const name = str("name");
  const email = str("email");
  const topic = str("topic");
  const message = str("message");

  // Honeypot: real users never fill this hidden field.
  if (str("website")) return Response.json({ ok: true });

  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 120) errors.name = "Enter your name.";
  if (!EMAIL.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  if (!TOPICS.includes(topic)) errors.topic = "Choose a topic.";
  if (message.length < 10 || message.length > 4000) errors.message = "Write at least 10 characters.";

  if (Object.keys(errors).length) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  return Response.json({ ok: true });
}
