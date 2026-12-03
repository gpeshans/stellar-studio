// Studio contact details that are the same in every language. The postal
// address isn't shown on the site; it feeds structured data only, so search
// engines can match the studio to its Maps listing.
export const CONTACT = {
  email: "info@stellararchitecture.com",
  phone: "+389 77 516 992",
  /** The phone number in E.164 form, for tel: links and structured data. */
  phoneE164: "+38977516992",
  address: {
    street: "Bulevar Partizanski Odredi 106/1-42",
    city: "Skopje",
    postalCode: "1000",
    country: "MK",
  },
  /** Opening hours in schema.org form; the display text is footer.hours. */
  openingHours: "Mo-Fr 08:00-16:00",
  /** The studio's pin on Google Maps. */
  geo: { latitude: 42.0037492, longitude: 21.3948013 },
  mapsUrl: "https://maps.google.com/?cid=11500397634677258090",
  /**
   * Profiles linked in the footer. `owner` says whose profile it is, the
   * studio's or Brankica's own, so structured data puts it on the right one.
   */
  social: [
    { name: "Instagram", url: "https://www.instagram.com/stellar.architecture/", owner: "studio" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/brankicaad/", owner: "founder" },
  ],
} as const;
