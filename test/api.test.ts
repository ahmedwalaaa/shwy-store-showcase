import { describe, expect, test } from "vitest";
import { POST as contact } from "@/app/api/contact/route";
import { POST as newsletter } from "@/app/api/newsletter/route";

const send = async (handler: (r: Request) => Promise<Response>, body: string) => {
  const res = await handler(new Request("https://shwy.example/api", { method: "POST", body }));
  return { status: res.status, body: await res.json() };
};

describe.each([
  ["contact", contact],
  ["newsletter", newsletter],
])("%s form", (_, handler) => {
  test("answers 400 to anything that is not a form", async () => {
    for (const body of ["", "not json", "null", "5", '"hi"']) {
      expect((await send(handler, body)).status, body).toBe(400);
    }
  });
});

const message = { name: "Mona", email: "mona@example.com", topic: "sizing", message: "Does the puffer run large?" };

test("the contact form accepts a complete message", async () => {
  expect(await send(contact, JSON.stringify(message))).toEqual({ status: 200, body: { ok: true } });
});

test("the contact form names every field that needs fixing", async () => {
  const res = await send(contact, JSON.stringify({ ...message, email: "mona@", topic: "gossip" }));
  expect(res.status).toBe(422);
  expect(Object.keys(res.body.errors)).toEqual(["email", "topic"]);
});

test("the newsletter form checks the email address", async () => {
  expect((await send(newsletter, '{"email":" mona@example.com "}')).status).toBe(200);
  expect((await send(newsletter, '{"email":"mona"}')).status).toBe(422);
});
