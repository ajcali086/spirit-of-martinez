/** The site's general address. Forwarded by ImprovMX to the curator. */
export const CONTACT_EMAIL = "contact@spiritofmartinez.com";

export const contactHref = (subject?: string) =>
  `mailto:${CONTACT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
