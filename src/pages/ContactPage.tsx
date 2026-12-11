"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2, Leaf, Navigation } from "lucide-react";
import { FARM, telLink, whatsappLink, mapsDirectionsLink, mapsEmbedUrl } from "@/config";
import { api } from "@/services/api";
import { useToast } from "@/hooks/useToast";

export default function ContactPage() {
    const { addToast } = useToast();
    const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);

    const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.message.trim()) {
            addToast("Please add your name and a message.");
            return;
        }
        if (!form.email.trim() && !form.phone.trim()) {
            addToast("Please leave an email or phone so we can reply.");
            return;
        }
        setSubmitting(true);
        try {
            await api.createInquiry(form);
            setSent(true);
        } catch (err: any) {
            addToast(err?.message || "Could not send. Please message us on WhatsApp instead.");
        } finally {
            setSubmitting(false);
        }
    };

    const field =
        "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors";

    const contactCards = [
        { icon: Phone, label: "Call us", value: FARM.phone, href: telLink() },
        { icon: MessageCircle, label: "WhatsApp", value: "Chat with us", href: whatsappLink(`Hello ${FARM.name} 🌱, I have a question.`) },
        { icon: Mail, label: "Email", value: FARM.email, href: `mailto:${FARM.email}` },
    ];

    return (
        <div className="bg-slate-50 min-h-screen">
            {/* Hero */}
            <section className="relative overflow-hidden bg-primary-900 text-white py-16 md:py-20">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-15" />
                <div className="container relative z-10 mx-auto px-4 max-w-4xl text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-800/60 border border-primary-700 text-primary-200 text-sm mb-5">
                        <Leaf className="w-4 h-4" /> We'd love to hear from you
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">Get in Touch</h1>
                    <p className="text-lg text-primary-100 max-w-2xl mx-auto">
                        Questions about our produce, bulk orders or deliveries? Reach out any time.
                    </p>
                </div>
            </section>

            <div className="container mx-auto px-4 max-w-5xl py-14">
                <div className="grid md:grid-cols-3 gap-4 mb-12">
                    {contactCards.map((c) => (
                        <a
                            key={c.label}
                            href={c.href}
                            target={c.label === "WhatsApp" ? "_blank" : undefined}
                            rel="noopener noreferrer"
                            className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 shadow-sm hover:shadow-md hover:border-primary-200 transition-all"
                        >
                            <div className="bg-primary-50 text-primary-600 p-3 rounded-xl">
                                <c.icon className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{c.label}</p>
                                <p className="font-bold text-slate-800">{c.value}</p>
                            </div>
                        </a>
                    ))}
                </div>

                <div className="grid md:grid-cols-5 gap-8">
                    {/* Form */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="md:col-span-3 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8"
                    >
                        {sent ? (
                            <div className="text-center py-10">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">Message sent!</h2>
                                <p className="text-slate-500 mb-6">Thank you, {form.name.split(" ")[0] || "friend"}. We'll get back to you soon.</p>
                                <Button variant="outline" onClick={() => { setSent(false); setForm({ name: "", email: "", phone: "", subject: "", message: "" }); }}>
                                    Send another message
                                </Button>
                            </div>
                        ) : (
                            <form onSubmit={submit} className="space-y-5">
                                <h2 className="text-2xl font-bold text-slate-900 mb-1">Send us a message</h2>
                                <p className="text-sm text-slate-500 mb-4">We usually reply within a day.</p>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Name *</label>
                                        <input className={field} value={form.name} onChange={update("name")} placeholder="Your name" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Phone</label>
                                        <input className={field} value={form.phone} onChange={update("phone")} placeholder="98XXXXXXXX" />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Email</label>
                                    <input type="email" className={field} value={form.email} onChange={update("email")} placeholder="you@example.com" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Subject</label>
                                    <input className={field} value={form.subject} onChange={update("subject")} placeholder="How can we help?" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Message *</label>
                                    <textarea className={field} rows={5} value={form.message} onChange={update("message")} placeholder="Write your message…" />
                                </div>
                                <Button type="submit" size="lg" className="w-full font-bold h-12 gap-2" disabled={submitting}>
                                    {submitting ? (
                                        <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Sending…</>
                                    ) : (
                                        <><Send className="w-4 h-4" /> Send Message</>
                                    )}
                                </Button>
                            </form>
                        )}
                    </motion.div>

                    {/* Side info */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-primary-900 text-white rounded-3xl p-8">
                            <h3 className="text-xl font-bold mb-4">Visit the farm</h3>
                            <div className="flex items-start gap-3 text-primary-100">
                                <MapPin className="w-5 h-5 shrink-0 mt-0.5 text-accent-500" />
                                <p>{FARM.address}</p>
                            </div>
                            <a href={mapsDirectionsLink()} target="_blank" rel="noopener noreferrer" className="mt-4 block">
                                <Button variant="outline" className="w-full gap-2 bg-transparent text-white border-primary-700 hover:bg-primary-800">
                                    <Navigation className="w-4 h-4 text-accent-500" /> Get Directions
                                </Button>
                            </a>
                            <div className="mt-6 pt-6 border-t border-primary-800">
                                <p className="text-sm text-primary-200 mb-4">Prefer to chat? Order or ask questions on WhatsApp.</p>
                                <a href={whatsappLink(`Hello ${FARM.name} 🌱, I have a question.`)} target="_blank" rel="noopener noreferrer">
                                    <Button className="w-full gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white border-0">
                                        <MessageCircle className="w-5 h-5" /> Message on WhatsApp
                                    </Button>
                                </a>
                            </div>
                        </div>
                        <div className="bg-white rounded-3xl border border-slate-200 p-8">
                            <h3 className="text-lg font-bold text-slate-900 mb-2">Opening hours</h3>
                            <ul className="text-sm text-slate-600 space-y-1.5">
                                <li className="flex justify-between"><span>Sunday – Friday</span><span className="font-medium">7:00 – 18:00</span></li>
                                <li className="flex justify-between"><span>Saturday</span><span className="font-medium">8:00 – 14:00</span></li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Map */}
                <div className="mt-12">
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-primary-600" /> Find us on the map
                        </h3>
                        <a href={mapsDirectionsLink()} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm" className="gap-2">
                                <Navigation className="w-4 h-4 text-primary-600" /> Get Directions
                            </Button>
                        </a>
                    </div>
                    <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
                        <iframe
                            title="Kalika Krishi farm location"
                            src={mapsEmbedUrl()}
                            width="100%"
                            height="420"
                            style={{ border: 0 }}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            allowFullScreen
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
