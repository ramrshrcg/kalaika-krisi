"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Phone, MessageCircle, CheckCircle2 } from "lucide-react";
import { FARM, telLink, formatRs } from "@/config";
import { submitOrder, type CustomerDetails } from "@/services/order";
import type { OrderItem } from "@/services/api";
import { useToast } from "@/hooks/useToast";
import { useAuth } from "@/hooks/useAuth";

interface CheckoutPanelProps {
    items: OrderItem[];
    total: number;
    summaryLabel: string; // e.g. "3 items in cart"
    onBack: () => void;
    onComplete?: () => void; // e.g. clear cart
}

export function CheckoutPanel({ items, total, summaryLabel, onBack, onComplete }: CheckoutPanelProps) {
    const { addToast } = useToast();
    const { user, isStaff } = useAuth();
    const [form, setForm] = useState<CustomerDetails>({
        customerName: "",
        phone: "",
        address: "",
        note: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [placed, setPlaced] = useState<string | null>(null);

    // Prefill the form from the signed-in customer's saved details (once).
    useEffect(() => {
        if (user && !isStaff) {
            setForm((f) => ({
                ...f,
                customerName: f.customerName || user.name || "",
                phone: f.phone || user.phone || "",
                address: f.address || user.address || "",
            }));
        }
    }, [user, isStaff]);

    const update = (key: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value }));

    const valid = form.customerName.trim().length > 1 && form.phone.trim().length >= 7;

    const placeOrder = async () => {
        if (!valid) {
            addToast("Please enter your name and phone number.");
            return;
        }
        setSubmitting(true);
        try {
            const { reference, waLink } = await submitOrder(items, total, form, "whatsapp");
            setPlaced(reference ?? "sent");
            // Open WhatsApp with the pre-filled order message.
            window.open(waLink, "_blank", "noopener");
            addToast("✅ Opening WhatsApp to confirm your order…");
            onComplete?.();
        } catch {
            addToast("Could not place the order. Please call us instead.");
        } finally {
            setSubmitting(false);
        }
    };

    if (placed) {
        return (
            <div className="bg-white rounded-2xl shadow-sm border p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Order sent!</h2>
                <p className="text-slate-500 mb-2">
                    {placed !== "sent" && (
                        <>Your reference is <span className="font-mono font-semibold text-slate-800">{placed}</span>.<br /></>
                    )}
                    We've opened WhatsApp so you can confirm with us directly. If it didn't open, message or call us below.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
                    <a href={telLink()}>
                        <Button variant="outline" className="w-full sm:w-auto gap-2">
                            <Phone className="w-4 h-4" /> Call {FARM.phone}
                        </Button>
                    </a>
                    <Button onClick={onBack} className="w-full sm:w-auto">Done</Button>
                </div>
            </div>
        );
    }

    const field =
        "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors";

    return (
        <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
            <button onClick={onBack} className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 mb-6">
                <ArrowLeft className="mr-2 w-4 h-4" /> Back
            </button>

            <h2 className="text-2xl font-bold mb-1">Place your order</h2>
            <p className="text-slate-500 text-sm mb-6">
                Tell us where to deliver and we'll confirm everything with you on WhatsApp — no online payment needed.
            </p>

            <div className="p-4 bg-primary-50 border border-primary-100 rounded-xl mb-6 flex justify-between items-center">
                <div>
                    <p className="font-semibold text-slate-800">{summaryLabel}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Final price confirmed on WhatsApp.</p>
                </div>
                <p className="font-extrabold text-xl text-primary-700">{formatRs(total)}</p>
            </div>

            <div className="space-y-4 mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700">Your name *</label>
                        <input className={field} placeholder="Ram Bahadur" value={form.customerName} onChange={update("customerName")} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700">Phone number *</label>
                        <input className={field} placeholder="98XXXXXXXX" value={form.phone} onChange={update("phone")} />
                    </div>
                </div>
                <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Delivery address</label>
                    <input className={field} placeholder="Tole, city / district" value={form.address} onChange={update("address")} />
                </div>
                <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Note (optional)</label>
                    <textarea className={field} rows={2} placeholder="Preferred delivery time, special requests…" value={form.note} onChange={update("note")} />
                </div>
            </div>

            <Button
                size="lg"
                className="w-full font-bold text-base h-14 gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white"
                onClick={placeOrder}
                disabled={submitting}
            >
                {submitting ? (
                    <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Sending…
                    </>
                ) : (
                    <>
                        <MessageCircle className="w-5 h-5" /> Order on WhatsApp
                    </>
                )}
            </Button>

            <div className="mt-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-100" />
                <span className="text-xs font-medium text-slate-400">or</span>
                <div className="h-px flex-1 bg-slate-100" />
            </div>

            <a href={telLink()} className="block mt-4">
                <Button variant="outline" size="lg" className="w-full h-14 gap-2 font-semibold">
                    <Phone className="w-5 h-5 text-primary-600" /> Call to order — {FARM.phone}
                </Button>
            </a>
        </div>
    );
}
