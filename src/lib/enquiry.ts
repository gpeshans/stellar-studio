import type { ServiceKey } from "./data";

/** The services with their own page under /services and a quote on request. */
export const QUOTE_SERVICES = ["architecture", "interiors"] as const;
export type QuoteService = (typeof QUOTE_SERVICES)[number];

export function isQuoteService(value: unknown): value is QuoteService {
  return QUOTE_SERVICES.includes(value as QuoteService);
}

/** Contact page link that opens the form with a service already picked. */
export function contactHref(service: ServiceKey) {
  return { pathname: "/contact", query: { service } };
}

/** What the contact form offers: the services, then "Something else". */
export type ContactChoice = ServiceKey | "other";

/** Subject lines of the notification emails, kept in one language for the inbox. */
export const EMAIL_SUBJECTS: Record<ContactChoice, string> = {
  architecture: "Quote request: Architecture",
  interiors: "Quote request: Interiors",
  glowUp: "Enquiry: Interior glow-up",
  beforeYouBuy: "Enquiry: Before you buy an apartment",
  dayWithArchitect: "Enquiry: A day with an architect",
  other: "Enquiry",
};
