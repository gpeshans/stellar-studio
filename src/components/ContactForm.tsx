"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CONTACT } from "@/lib/contact";
import { SERVICES, type ServiceKey } from "@/lib/data";
import { EMAIL_SUBJECTS, type ContactChoice } from "@/lib/enquiry";
import { submitNetlifyForm } from "@/lib/netlify-forms";
import { useSearchParam } from "@/lib/use-search-param";

type Status = "idle" | "sending" | "sent" | "error";
type Errors = { service?: boolean; name?: boolean; email?: boolean };

const CHOICES: ContactChoice[] = [...SERVICES, "other"];
const isService = (value: unknown): value is ServiceKey => SERVICES.includes(value as ServiceKey);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LABEL = "block text-[14px] text-muted";
const INPUT =
  "block w-full rounded-none border-0 border-b border-ink bg-transparent py-2 text-body text-ink outline-none focus:border-b-2 focus:border-cobalt focus:pb-[7px]";
const ERROR = "mt-1.5 text-[14px] text-error";

/**
 * The contact form, as simple as it gets: pick a service (or "Something
 * else"), leave a name and an email (phone, message and the newsletter
 * optional), send. Links from a service open it with that service picked
 * (?service=). Sent to Netlify Forms as "contact".
 */
export default function ContactForm() {
  const tf = useTranslations("contact.form");
  const ts = useTranslations("data.services");
  const tc = useTranslations("common");
  const locale = useLocale();
  const fromLink = useSearchParam("service");
  const [choice, setChoice] = useState<ContactChoice | null>(null);
  const selected = choice ?? (isService(fromLink) ? fromLink : null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const thanks = useRef<HTMLDivElement>(null);

  // The form is replaced by the thank-you once sent: move focus there, so
  // keyboard and screen reader users don't lose their place.
  useEffect(() => {
    if (status === "sent") thanks.current?.focus();
  }, [status]);

  const label = (key: ContactChoice) => (key === "other" ? tf("other") : ts(`${key}.title`));

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const found: Errors = { service: !selected, name: !name, email: !EMAIL.test(email) };
    setErrors(found);
    if (found.service || found.name || found.email) {
      // Take the visitor to the first thing to fix.
      const first = found.service ? "input[name=service]" : found.name ? "#contact-name" : "#contact-email";
      form.querySelector<HTMLElement>(first)?.focus();
      return;
    }

    setStatus("sending");
    const ok = await submitNetlifyForm("contact", {
      subject: `${EMAIL_SUBJECTS[selected!]} · ${name}`,
      language: locale,
      service: label(selected!),
      name,
      email,
      phone: String(data.get("phone") ?? ""),
      message: String(data.get("message") ?? ""),
      newsletter: data.get("newsletter") ? "yes" : "no",
      "bot-field": String(data.get("bot-field") ?? ""),
    });
    setStatus(ok ? "sent" : "error");
  }

  if (status === "sent") {
    return (
      <div ref={thanks} role="status" tabIndex={-1} className="outline-none">
        <p className="text-name leading-[1.3]">{tf("successTitle")}</p>
        <p className="mt-2">{tf("successMessage")}</p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setChoice(null);
          }}
          className="mt-[18px] text-small text-cobalt hover:underline hover:underline-offset-[3px]"
        >
          {tf("sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form name="contact" onSubmit={handleSubmit} noValidate>
      <fieldset aria-describedby={errors.service ? "contact-service-error" : undefined}>
        {/* Floated so the legend lays out like a heading, not in the border. */}
        <legend className="float-left mb-3.5 w-full text-[20px] leading-[1.3]">{tf("planning")}</legend>
        <div className="clear-both flex flex-wrap gap-2">
        {CHOICES.map((key) => (
          <span key={key}>
            <input
              type="radio"
              name="service"
              id={`service-${key}`}
              value={key}
              checked={selected === key}
              onChange={() => {
                setChoice(key);
                setErrors((current) => ({ ...current, service: false }));
              }}
              className="peer sr-only"
            />
            <label
              htmlFor={`service-${key}`}
              className="inline-block cursor-pointer border border-ink px-3.5 py-[9px] text-[15px] leading-[1.3] transition-colors hover:border-cobalt hover:text-cobalt peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt"
            >
              {label(key)}
            </label>
          </span>
        ))}
        </div>
        {errors.service && (
          <p id="contact-service-error" className={ERROR}>
            {tf("errService")}
          </p>
        )}
      </fieldset>

      <div className="mt-6">
        <label htmlFor="contact-name" className={LABEL}>
          {tf("name")}
        </label>
        <input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          aria-invalid={errors.name || undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={INPUT}
        />
        {errors.name && (
          <p id="contact-name-error" className={ERROR}>
            {tf("errName")}
          </p>
        )}
      </div>

      <div className="mt-6">
        <label htmlFor="contact-email" className={LABEL}>
          {tf("email")}
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={errors.email || undefined}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className={INPUT}
        />
        {errors.email && (
          <p id="contact-email-error" className={ERROR}>
            {tf("errEmail")}
          </p>
        )}
      </div>

      <div className="mt-6">
        <label htmlFor="contact-phone" className={LABEL}>
          {tf("phoneOptional")}
        </label>
        <input id="contact-phone" name="phone" type="tel" autoComplete="tel" className={INPUT} />
      </div>

      <div className="mt-6">
        <label htmlFor="contact-message" className={LABEL}>
          {tf("messageOptional")}
        </label>
        <textarea id="contact-message" name="message" rows={3} className={`${INPUT} min-h-[84px] resize-y`} />
      </div>

      {/* Opt-in only: unticked until the visitor ticks it. A square box like
          the service choices: black when ticked, with a white tick. */}
      <label htmlFor="contact-newsletter" className="group mt-7 flex cursor-pointer items-start gap-3 text-[15px] leading-[1.45]">
        <input id="contact-newsletter" name="newsletter" type="checkbox" value="yes" className="peer sr-only" />
        <span className="mt-[3px] flex size-[18px] shrink-0 items-center justify-center border border-ink bg-paper transition-colors group-hover:border-cobalt peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt">
          <svg viewBox="0 0 12 10" aria-hidden="true" className="size-[11px] fill-none stroke-paper stroke-2">
            <path d="M1 5.2 4.3 8.5 11 1.5" />
          </svg>
        </span>
        <span>{tf("newsletter")}</span>
      </label>

      {/* Netlify's honeypot: hidden from people, so anything typed here is a bot. */}
      <p className="hidden" aria-hidden="true">
        <label>
          Leave this empty
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-8 bg-ink px-[26px] py-3.5 text-[16px] font-medium text-paper transition-colors hover:bg-cobalt disabled:cursor-wait disabled:opacity-60"
      >
        {status === "sending" ? tc("sending") : tc("sendMessage")}
      </button>
      {status === "error" && (
        <p role="alert" className={ERROR}>
          {tf("errorMessage", { email: CONTACT.email })}
        </p>
      )}
      <p className="mt-3.5 text-[14px] text-muted">{tf("privacy")}</p>
    </form>
  );
}
