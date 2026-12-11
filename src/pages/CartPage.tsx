"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Trash2, ShieldCheck, Scale, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import { useCart } from "@/hooks/useCart";
import { formatRs } from "@/config";
import { CheckoutPanel } from "@/components/CheckoutPanel";

export default function CartPage() {
    const { cartItems, removeFromCart, updateQuantity, cartTotal, cartCount, clearCart } = useCart();
    const [step, setStep] = useState<"cart" | "checkout">("cart");

    const lineTotal = (item: (typeof cartItems)[number]) =>
        item.price * (item.isCatchWeight ? item.estimatedWeight || 1 : 1) * item.quantity;

    if (step === "checkout") {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-12">
                <CheckoutPanel
                    items={cartItems.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price, unit: i.unit }))}
                    total={cartTotal}
                    summaryLabel={`${cartCount} item${cartCount === 1 ? "" : "s"} in your cart`}
                    onBack={() => setStep("cart")}
                    onComplete={clearCart}
                />
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-5xl px-4 py-8 md:py-12">
            <Link to="/market" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 mb-8">
                <ArrowLeft className="mr-2 w-4 h-4" /> Continue Shopping
            </Link>

            <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Your Cart</h1>

            {cartItems.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border shadow-sm flex flex-col items-center justify-center">
                    <div className="bg-slate-50 p-6 rounded-full inline-block mb-6 text-slate-300">
                        <ShoppingBag className="w-16 h-16" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Your cart is empty</h2>
                    <p className="text-slate-500 mb-8">Looks like you haven't added any farm fresh produce yet.</p>
                    <Link to="/market">
                        <Button size="lg" className="rounded-full px-8">Browse Market</Button>
                    </Link>
                </div>
            ) : (
                <div className="flex flex-col lg:flex-row gap-8">
                    <div className="lg:w-2/3 space-y-4">
                        {cartItems.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-2xl border shadow-sm"
                            >
                                <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-xl border shrink-0" />
                                <div className="flex-1 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-lg text-slate-900 leading-tight">{item.name}</h3>
                                            <p className="text-sm text-slate-500 mt-1">{formatRs(item.price)} {item.unit}</p>
                                            {item.isCatchWeight && (
                                                <div className="flex items-center gap-1 mt-2 text-xs font-medium text-amber-600 bg-amber-50 self-start px-2 py-1 rounded-md w-max">
                                                    <Scale className="w-3 h-3" /> Catch-Weight: Est. {item.estimatedWeight}kg
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            aria-label="Remove item"
                                            className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between mt-4">
                                        <div className="flex items-center border rounded-lg overflow-hidden bg-slate-50">
                                            <button
                                                className="w-8 h-8 flex items-center justify-center font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-50"
                                                onClick={() => updateQuantity(item.id, -1)}
                                                disabled={item.quantity <= 1}
                                            >−</button>
                                            <div className="w-10 h-8 flex items-center justify-center font-bold text-sm text-slate-900 border-x border-slate-200 bg-white">
                                                {item.quantity}
                                            </div>
                                            <button
                                                className="w-8 h-8 flex items-center justify-center font-medium text-slate-600 hover:bg-slate-200"
                                                onClick={() => updateQuantity(item.id, 1)}
                                            >+</button>
                                        </div>
                                        <div className="font-bold text-lg">{formatRs(lineTotal(item))}</div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <div className="lg:w-1/3">
                        <div className="bg-white p-6 rounded-2xl border shadow-sm sticky top-24">
                            <h3 className="font-bold text-xl mb-6">Order Summary</h3>
                            <div className="space-y-4 mb-6 text-sm">
                                <div className="flex justify-between text-slate-600">
                                    <span>Subtotal ({cartCount} items)</span>
                                    <span className="font-medium text-slate-900">{formatRs(cartTotal)}</span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span>Delivery</span>
                                    <span className="font-medium text-slate-500">Arranged on order</span>
                                </div>
                            </div>
                            <div className="border-t pt-4 mb-6">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-bold text-lg text-slate-900">Estimated Total</span>
                                    <span className="font-extrabold text-2xl text-primary-600">{formatRs(cartTotal)}</span>
                                </div>
                                <p className="text-xs text-slate-500">*Final price &amp; delivery confirmed when you place the order.</p>
                            </div>
                            <Button size="lg" className="w-full font-bold h-12 text-base" onClick={() => setStep("checkout")}>
                                Place Order
                            </Button>
                            <div className="mt-6 flex items-start gap-2 text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border">
                                <ShieldCheck className="w-5 h-5 text-primary-500 shrink-0" />
                                <p>No online payment needed — confirm your order with us directly on WhatsApp or by phone.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
