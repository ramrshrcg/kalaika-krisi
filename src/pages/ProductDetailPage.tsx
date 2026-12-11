"use client";

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowLeft, ShieldCheck, Scale, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/useToast";
import { useProducts } from "@/hooks/useProducts";
import { api, type Product } from "@/services/api";
import { FALLBACK_PRODUCTS } from "@/data/products";
import { formatRs } from "@/config";
import { CheckoutPanel } from "@/components/CheckoutPanel";

export default function ProductDetailPage() {
    const params = useParams();
    const productId = Number(params.id);

    const { addToCart } = useCart();
    const { addToast } = useToast();
    const { products: allProducts } = useProducts();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [step, setStep] = useState<"product" | "checkout">("product");

    useEffect(() => {
        let active = true;
        setLoading(true);
        api
            .getProduct(productId)
            .then((p) => active && setProduct(p))
            .catch(() => {
                const fallback = FALLBACK_PRODUCTS.find((p) => p.id === productId) || null;
                if (active) setProduct(fallback);
            })
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [productId]);

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-24 text-center">
                <h1 className="text-2xl font-bold text-slate-800 mb-3">Product not found</h1>
                <p className="text-slate-500 mb-8">This item may no longer be available.</p>
                <Link to="/market"><Button>Back to Market</Button></Link>
            </div>
        );
    }

    const estimatedTotal = product.isCatchWeight
        ? product.price * (product.estimatedWeight || 1) * quantity
        : product.price * quantity;

    const handleAddToCart = () => {
        addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            unit: product.unit,
            image: product.image,
            quantity,
            isCatchWeight: product.isCatchWeight,
            estimatedWeight: product.estimatedWeight || undefined,
            uin: product.uin || undefined,
        });
        addToast(`✅ Added ${quantity} × ${product.name} to your cart.`);
    };

    if (step === "checkout") {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-12">
                <CheckoutPanel
                    items={[{ name: product.name, quantity, price: product.price, unit: product.unit }]}
                    total={estimatedTotal}
                    summaryLabel={`${product.name} × ${quantity}`}
                    onBack={() => setStep("product")}
                />
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-5xl px-4 py-8 md:py-16">
            <Link to="/market" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 mb-8">
                <ArrowLeft className="mr-2 w-4 h-4" /> Back to Market
            </Link>

            <div className="flex flex-col md:flex-row gap-10">
                <div className="md:w-1/2">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="aspect-square rounded-3xl overflow-hidden bg-slate-100 border relative shadow-sm"
                    >
                        <img
                            src={product.image}
                            alt={product.name}
                            onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/products/veggies.jpg"; }}
                            className="object-cover w-full h-full"
                        />
                        {product.tag && (
                            <div className="absolute top-4 left-4 z-10">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-white/90 text-slate-800 shadow-sm backdrop-blur-sm">
                                    {product.tag}
                                </span>
                            </div>
                        )}
                    </motion.div>
                </div>

                <div className="md:w-1/2 flex flex-col justify-center">
                    <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider mb-2">{product.category}</span>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">{product.name}</h1>
                    <p className="text-lg text-slate-600 mb-4 leading-relaxed">{product.description}</p>

                    <div className="mb-6">
                        {product.stock <= 0 ? (
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 bg-red-50 px-3 py-1 rounded-full">Out of stock</span>
                        ) : product.stock <= 15 ? (
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">Only {product.stock} left — order soon</span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">In stock</span>
                        )}
                    </div>

                    {product.isCatchWeight && (
                        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl mb-6 shadow-sm">
                            <div className="flex items-start gap-3">
                                <Scale className="text-amber-600 w-6 h-6 shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="font-bold text-amber-900 mb-1">Catch-Weight Item</h4>
                                    <p className="text-sm text-amber-800 leading-relaxed">
                                        This is a live/fresh product priced by the <strong>estimated weight ({product.estimatedWeight}kg)</strong>. The final amount is confirmed after weighing.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {product.uin && (
                        <div className="flex items-center gap-2 mb-6 text-sm text-slate-500">
                            <ShieldCheck className="w-4 h-4 text-primary-500" /> Traceability UIN:
                            <span className="font-mono text-slate-800 bg-slate-100 px-2 py-0.5 rounded">{product.uin}</span>
                        </div>
                    )}

                    <div className="border-t border-b py-6 mb-8 flex items-center justify-between">
                        <div>
                            <span className="text-3xl font-extrabold text-slate-900">{formatRs(product.price)}</span>
                            <span className="text-slate-500 font-medium ml-2">{product.unit}</span>
                        </div>
                        <div className="flex items-center border rounded-lg bg-white overflow-hidden shadow-sm">
                            <button
                                className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                disabled={quantity <= 1}
                            >
                                −
                            </button>
                            <div className="w-12 h-10 flex items-center justify-center font-bold text-slate-900 border-x">{quantity}</div>
                            <button className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-50" onClick={() => setQuantity(quantity + 1)}>
                                +
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <Button size="lg" disabled={product.stock <= 0} className="flex-1 font-bold text-base h-14 gap-2" onClick={() => setStep("checkout")}>
                            <MessageCircle className="w-5 h-5" /> {product.stock <= 0 ? "Out of stock" : `Order Now (${formatRs(estimatedTotal)})`}
                        </Button>
                        <Button size="lg" variant="outline" disabled={product.stock <= 0} className="h-14 px-8 border-primary-200 text-primary-700 hover:bg-primary-50" onClick={handleAddToCart}>
                            <ShoppingCart className="w-5 h-5" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Related products */}
            {(() => {
                const related = allProducts.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
                if (related.length === 0) return null;
                return (
                    <div className="mt-16 md:mt-24">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">You may also like</h2>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                            {related.map((p) => (
                                <Link key={p.id} to={`/product/${p.id}`} className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all">
                                    <div className="h-40 bg-slate-100 overflow-hidden">
                                        <img src={p.image} alt={p.name} loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/products/veggies.jpg"; }} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                                    </div>
                                    <div className="p-4">
                                        <p className="font-semibold text-slate-900 line-clamp-1 group-hover:text-primary-600 transition-colors">{p.name}</p>
                                        <p className="font-bold text-slate-900 mt-1">{formatRs(p.price)} <span className="text-xs font-medium text-slate-500">{p.unit}</span></p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}
