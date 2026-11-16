/** Placeholder contact details (e.g. "+880 1XXX-XXXXXX", "@example.com") are never shown or put in schema. */
export function isRealPhone(phone: string) {
  return /\d/.test(phone) && !/x/i.test(phone) && phone.replace(/\D/g, "").length >= 7;
}

export function isRealEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !/@example\.(com|org|net)$/i.test(email);
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}
