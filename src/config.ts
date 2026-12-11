// Central place for farm contact details and small helpers.
// Values come from Vite env vars (see .env.example); sensible fallbacks keep
// the site working even if the env is not configured yet.

const env = import.meta.env;

export const FARM = {
  name: "Kalika Krishi",
  legalName: "Kalika Krishi Tatha Pashupanchi Farm",
  whatsapp: (env.VITE_WHATSAPP as string) || "9779800000000",
  phone: (env.VITE_PHONE as string) || "+977 9800000000",
  email: (env.VITE_EMAIL as string) || "hello@kalikakrishi.com.np",
  address: (env.VITE_ADDRESS as string) || "Kalika Krishi Tatha Pashupanchi Farm, Nepal",
};

// Builds a wa.me link that opens WhatsApp with a pre-filled message.
export function whatsappLink(message: string): string {
  const number = FARM.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

// Builds a tel: link from the display phone number.
export function telLink(): string {
  const number = FARM.phone.replace(/[^\d+]/g, "");
  return `tel:${number}`;
}

export function formatRs(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-IN")}`;
}
