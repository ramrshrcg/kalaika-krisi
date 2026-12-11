"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PackageSearch, Clock, CheckCircle2, Truck, XCircle, Search } from "lucide-react";
import { api } from "@/services/api";
import { formatRs } from "@/config";
import { useAuth } from "@/hooks/useAuth";

type Tracked = Awaited<ReturnType<typeof api.trackOrder>>;

const STEPS = [
    { key: "new", label: "Order received", icon: Clock },
    { key: "confirmed", label: "Confirmed & preparing", icon: Truck },
    { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

export default function TrackOrderPage() {
    const [searchParams] = useSearchParams();
    const { user } = useAuth();
    const [reference, setReference] = useState(searchParams.get("ref") || "");
    const [phone, setPhone] = useState("");
    const [order, setOrder] = useState<Tracked | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Prefill the phone for signed-in customers (they still click Track).
    useEffect(() => {
        if (user?.phone) setPhone((p) => p || user.phone!);
    }, [user]);

    const track = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setOrder(null);
        if (!reference.trim() || !phone.trim()) {
            setError("Please enter both your order reference and phone number.");
            return;
        }
        setLoading(true);
        try {
            const result = await api.trackOrder(reference.trim(), phone.trim());
            setOrder(result);
        } catch (err: any) {
            setError(err?.message || "Could not find that order.");
        } finally {
            setLoading(false);
        }
    };

    const field =
        "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors";

    const currentStep = order ? STEPS.findIndex((s) => s.key === order.status) : -1;
    const cancelled = order?.status === "cancelled";

    return (
        <div className="bg-slate-50 min-h-[85vh]">
            <section className="bg-primary-900 text-white py-14">
                <div className="container mx-auto px-4 max-w-3xl text-center">
                    <div className="w-14 h-14 bg-primary-800/70 rounded-2xl flex items-center justify-center mx-auto mb-5">
                        <PackageSearch className="w-7 h-7 text-accent-500" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Track your order</h1>
                    <p className="text-primary-100">Enter the reference we sent you and the phone number you ordered with.</p>
                </div>
            </section>

            <div className="container mx-auto px-4 max-w-2xl py-12">
                <form onSubmit={track} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 mb-8">
                    <div className="grid sm:grid-cols-2 gap-4 mb-5">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-slate-700">Order reference</label>
                            <input className={field} placeholder="ORD-12345" value={reference} onChange={(e) => setReference(e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-slate-700">Phone number</label>
                            <input className={field} placeholder="98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                        </div>
                    </div>
                    {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
                    <Button type="submit" size="lg" className="w-full font-bold h-12 gap-2" disabled={loading}>
                        {loading ? <>Searching…</> : <><Search className="w-4 h-4" /> Track Order</>}
                    </Button>
                </form>

                {order && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <p className="text-sm text-slate-500">Order</p>
                                <p className="text-xl font-extrabold text-slate-900">{order.reference}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-slate-500">Total</p>
                                <p className="text-xl font-extrabold text-primary-700">{formatRs(order.total)}</p>
                            </div>
                        </div>

                        {cancelled ? (
                            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-600">
                                <XCircle className="w-6 h-6 text-slate-400" />
                                <p>This order was cancelled. Please contact us if you think this is a mistake.</p>
                            </div>
                        ) : (
                            <div className="space-y-6 mb-6">
                                {STEPS.map((step, i) => {
                                    const done = i <= currentStep;
                                    const active = i === currentStep;
                                    return (
                                        <div key={step.key} className="flex items-start gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-300"}`}>
                                                <step.icon className="w-5 h-5" />
                                            </div>
                                            <div className="pt-1.5">
                                                <p className={`font-bold ${done ? "text-slate-900" : "text-slate-400"}`}>{step.label}</p>
                                                {active && <p className="text-sm text-primary-600 font-medium">Current status</p>}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        <div className="border-t border-slate-100 pt-5">
                            <p className="text-sm font-semibold text-slate-700 mb-2">Items</p>
                            <ul className="space-y-1 text-sm text-slate-600">
                                {order.items.map((it, idx) => (
                                    <li key={idx} className="flex justify-between">
                                        <span>{it.name} × {it.quantity}</span>
                                        <span className="text-slate-400">{formatRs(it.price)} {it.unit}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
