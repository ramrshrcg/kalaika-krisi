import { api, type OrderItem } from "@/services/api";
import { FARM, whatsappLink, formatRs } from "@/config";

export interface CustomerDetails {
  customerName: string;
  phone: string;
  address?: string;
  note?: string;
}

function lineLabel(it: OrderItem): string {
  return `• ${it.name} — ${it.quantity} × ${formatRs(it.price)} (${it.unit})`;
}

export function buildOrderMessage(
  items: OrderItem[],
  total: number,
  customer: CustomerDetails,
  reference?: string
): string {
  const lines = items.map(lineLabel).join("\n");
  const parts = [
    `Hello ${FARM.name} 🌱, I would like to order:`,
    "",
    lines,
    "",
    `Estimated total: ${formatRs(total)}`,
    `Name: ${customer.customerName}`,
    `Phone: ${customer.phone}`,
  ];
  if (customer.address) parts.push(`Delivery address: ${customer.address}`);
  if (customer.note) parts.push(`Note: ${customer.note}`);
  if (reference) parts.push(`Order ref: ${reference}`);
  return parts.join("\n");
}

// Records the order (best-effort) and returns a WhatsApp deep link to send it.
// If the backend is unreachable the order still goes through on WhatsApp.
export async function submitOrder(
  items: OrderItem[],
  total: number,
  customer: CustomerDetails,
  channel: "whatsapp" | "phone" = "whatsapp"
): Promise<{ reference?: string; waLink: string }> {
  let reference: string | undefined;
  try {
    const order = await api.createOrder({
      customerName: customer.customerName,
      phone: customer.phone,
      address: customer.address,
      note: customer.note,
      channel,
      total: Math.round(total),
      items,
    });
    reference = order.reference;
  } catch {
    // Backend unavailable — continue with WhatsApp only.
  }
  const waLink = whatsappLink(buildOrderMessage(items, total, customer, reference));
  return { reference, waLink };
}
