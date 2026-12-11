"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FARM, whatsappLink } from "@/config";

const FAQS = [
    {
        q: "How do I place an order?",
        a: "Browse the shop, add items to your cart, then tap “Place Order”. Fill in your name, phone and delivery address and we’ll open WhatsApp with your order ready to send. There’s no online payment — we confirm everything with you directly.",
    },
    {
        q: "How do I pay?",
        a: "We confirm the final price on WhatsApp or by phone. You can pay on delivery (cash), or by eSewa / Khalti / bank transfer — whatever is easiest for you. We’ll share the details when we confirm your order.",
    },
    {
        q: "Where do you deliver, and how much is delivery?",
        a: "We deliver across the Kathmandu Valley and nearby areas. Delivery is arranged when we confirm your order, as the cost depends on your location and order size. For bulk or out-of-valley orders, message us and we’ll work something out.",
    },
    {
        q: "What does “catch-weight” mean?",
        a: "Some fresh items like whole chicken are sold by estimated weight. You’re charged for the actual weight after it’s weighed, so the final amount may differ slightly from the estimate shown.",
    },
    {
        q: "How fresh is the produce?",
        a: "Vegetables and eggs are harvested and collected the same day wherever possible. Everything comes directly from our farm — no middlemen — so it reaches you at peak freshness.",
    },
    {
        q: "Is everything organic?",
        a: "Yes. Our produce is grown with sustainable, organic practices, and our livestock is ethically raised. Livestock items carry a traceability UIN so you know exactly where they came from.",
    },
    {
        q: "Can I track my order?",
        a: "Yes — use the reference we send you on the Track Order page, along with your phone number, to see your order status any time.",
    },
    {
        q: "Can I order in bulk for my restaurant or shop?",
        a: "Absolutely. We regularly supply hotels, restaurants and retailers. Send us a message with what you need and we’ll arrange regular supply and pricing.",
    },
];

function Item({ q, a }: { q: string; a: string }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <button
                onClick={() => setOpen((o) => !o)}
                className="w-full flex items-center justify-between gap-4 p-5 text-left"
                aria-expanded={open}
            >
                <span className="font-bold text-slate-900">{q}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            {open && <p className="px-5 pb-5 -mt-1 text-slate-600 leading-relaxed">{a}</p>}
        </div>
    );
}

export default function FaqPage() {
    return (
        <div className="bg-slate-50 min-h-screen">
            <section className="bg-primary-900 text-white py-14">
                <div className="container mx-auto px-4 max-w-3xl text-center">
                    <div className="w-14 h-14 bg-primary-800/70 rounded-2xl flex items-center justify-center mx-auto mb-5">
                        <HelpCircle className="w-7 h-7 text-accent-500" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Frequently asked questions</h1>
                    <p className="text-primary-100">Everything you need to know about ordering from our farm.</p>
                </div>
            </section>

            <div className="container mx-auto px-4 max-w-3xl py-12">
                <div className="space-y-3 mb-12">
                    {FAQS.map((f) => (
                        <Item key={f.q} {...f} />
                    ))}
                </div>

                <div className="bg-primary-50 border border-primary-100 rounded-3xl p-8 text-center">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Still have a question?</h2>
                    <p className="text-slate-600 mb-6">We're happy to help — reach out any time.</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <a href={whatsappLink(`Hello ${FARM.name} 🌱, I have a question.`)} target="_blank" rel="noopener noreferrer">
                            <Button className="w-full sm:w-auto gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white">
                                <MessageCircle className="w-5 h-5" /> Ask on WhatsApp
                            </Button>
                        </a>
                        <Link to="/contact">
                            <Button variant="outline" className="w-full sm:w-auto">Contact us</Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
