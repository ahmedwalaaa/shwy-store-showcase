"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "@/lib/stores";
import { Button } from "../ui/Button";
import { SelectField, TextArea, TextField } from "../ui/Fields";
import { CheckCircleIcon, WarningIcon } from "../ui/icons";

const TOPICS = [
  { id: "order", label: "My order" },
  { id: "shipping", label: "Shipping & delivery" },
  { id: "returns", label: "Returns & exchanges" },
  { id: "sizing", label: "Sizing help" },
  { id: "wholesale", label: "Wholesale & stockists" },
  { id: "press", label: "Press & collaborations" },
  { id: "other", label: "Something else" },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX = 2000;

export function ContactForm() {
  const params = useSearchParams();
  const preset = params.get("topic");
  const [topic, setTopic] = useState(TOPICS.some((t) => t.id === preset) ? (preset as string) : "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const showOrder = ["order", "shipping", "returns"].includes(topic);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Enter your name.";
    if (!EMAIL.test(email.trim())) next.email = "Enter a valid email, like name@example.com.";
    if (!topic) next.topic = "Choose a topic so we can route your message.";
    if (message.trim().length < 10) next.message = "Write at least 10 characters so we can help.";
    setErrors(next);
    if (Object.keys(next).length) {
      const form = e.currentTarget;
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, order, message, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.errors) setErrors(data.errors);
        throw new Error("rejected");
      }
      setSent(true);
      toast("Message sent — we'll reply soon.", "success");
    } catch {
      toast("We couldn't send your message. Please try again, or email us directly.", "error", 6000);
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="border border-line-strong bg-surface p-8 sm:p-10">
        <CheckCircleIcon size={40} className="text-success" />
        <h2 className="display mt-5 text-5xl">Message sent</h2>
        <p className="mt-3 max-w-md text-muted">
          Thanks, {name.split(" ")[0] || "friend"}. We&apos;ll reply to <strong className="font-semibold text-fg">{email}</strong> within one business day.
        </p>
        <Button
          variant="secondary"
          className="mt-7"
          onClick={() => {
            setSent(false);
            setMessage("");
            setOrder("");
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-label="Contact form" className="space-y-6">
      {hasErrors && (
        <p role="alert" className="flex items-center gap-2 border border-danger p-4 text-[14px] text-danger">
          <WarningIcon size={20} className="shrink-0" /> Please check the highlighted fields.
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField label="Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <TextField label="Email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
      </div>
      <SelectField label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} error={errors.topic}>
        <option value="" className="bg-elevated">
          Select a topic…
        </option>
        {TOPICS.map((t) => (
          <option key={t.id} value={t.id} className="bg-elevated">
            {t.label}
          </option>
        ))}
      </SelectField>
      {showOrder && (
        <TextField label="Order number" optional value={order} onChange={(e) => setOrder(e.target.value)} placeholder="e.g. ASH-4K9X2Q" autoComplete="off" />
      )}
      <div>
        <TextArea
          label="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
          error={errors.message}
          rows={7}
          hint="The more detail you share, the faster we can help."
        />
        <p className="mt-1 text-right text-[12px] tabular-nums text-muted" aria-hidden="true">
          {message.length}/{MAX}
        </p>
      </div>

      {/* Honeypot — hidden from people and assistive tech; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <Button type="submit" size="lg" disabled={busy} className="w-full sm:w-auto">
        {busy ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
