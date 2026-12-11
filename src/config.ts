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
  // Farm location on Google Maps.
  lat: 28.0545306,
  lng: 84.4534513,
  mapsPlaceUrl: "https://maps.app.goo.gl/PcbHWUWGscKFsBQm6",
};

// "Get directions" deep link (opens the user's maps app to navigate here).
export function mapsDirectionsLink(): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${FARM.lat},${FARM.lng}`;
}

// Embeddable map URL (no API key needed) for an <iframe>.
export function mapsEmbedUrl(): string {
  return `https://www.google.com/maps?q=${FARM.lat},${FARM.lng}&z=15&output=embed`;
}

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
