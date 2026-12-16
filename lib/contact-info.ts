/** Placeholder contact details (e.g. "+880 1XXX-XXXXXX", "@example.com") are never shown or put in schema. */
export function isRealPhone(phone: string) {
  return /\d/.test(phone) && !/x/i.test(phone) && phone.replace(/\D/g, "").length >= 7;
}

export function isRealEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !/@example\.(com|org|net)$/i.test(email);
}

export function telHref(phone: string) {
  const digits = toInternationalDigits(phone);
  return `tel:+${digits}`;
}

/** International digits for a Bangladeshi number: "01957-159967" → "8801957159967". */
export function toInternationalDigits(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) digits = `88${digits}`;
  return digits;
}

/** https://wa.me link that opens a WhatsApp chat, optionally with a pre-filled message. */
export function whatsappHref(phone: string, message?: string) {
  const digits = toInternationalDigits(phone);
  if (digits.length < 8) return "";
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
