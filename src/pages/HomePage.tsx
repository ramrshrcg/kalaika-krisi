"use client";

import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowRight, Sprout, ShieldCheck, Sun, TrendingUp, Star, Truck, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/useToast";
import { useProducts } from "@/hooks/useProducts";
import { motion } from "framer-motion";
import { formatRs } from "@/config";
import type { Product } from "@/services/api";

export default function HomePage() {
  const { addToCart } = useCart();
  const { addToast } = useToast();
  const { products } = useProducts();

  const featured = products.slice(0, 4);

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      unit: product.unit,
      image: product.image,
      quantity: 1,
      isCatchWeight: product.isCatchWeight,
      estimatedWeight: product.estimatedWeight || undefined,
      uin: product.uin || undefined,
    });
    addToast(`✅ Added ${product.name} to your cart.`);
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary-900 text-white pb-16 pt-24 md:pb-24 md:pt-32">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950 via-primary-900/80 to-transparent" />

        <div className="container relative z-10 mx-auto px-4 flex flex-col items-start max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-800/50 border border-primary-700/50 text-primary-200 text-sm mb-6"
          >
            <Sun className="w-4 h-4" /> Fresh from our farm in Nepal
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 max-w-2xl leading-tight"
          >
            Nourish your family with <span className="text-accent-500">pure, local</span> produce
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-primary-100 mb-8 max-w-xl"
          >
            Organic grains, cold-pressed oils, free-range livestock and farm-fresh eggs — grown with care and delivered straight to your door.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link to="/market" className="inline-block w-full sm:w-auto">
              <Button size="lg" variant="accent" className="font-semibold text-primary-950 w-full">
                Shop Fresh Catalog <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/about" className="inline-block w-full sm:w-auto">
              <Button size="lg" className="bg-white/10 text-white hover:bg-white/20 border-0 w-full">
                Our Story
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-white border-b">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <div className="bg-primary-100 text-primary-600 p-3 rounded-xl">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-1">100% Traceable</h3>
                <p className="text-sm text-slate-500">Every livestock item is paired with a specific 12-digit UIN tracked from birth.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-amber-100 text-accent-600 p-3 rounded-xl">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-1">Fair 'Catch-Weight'</h3>
                <p className="text-sm text-slate-500">Pay for exactly what you get. Prices adjust fairly upon final weighing.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-primary-100 text-primary-600 p-3 rounded-xl">
                <Sprout className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-1">Grown with Care</h3>
                <p className="text-sm text-slate-500">Sustainably farmed and harvested fresh for the best flavour and nutrition.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Featured Harvest</h2>
              <p className="text-slate-500">Hand-picked fresh produce and ethically raised livestock.</p>
            </div>
            <Link to="/market" className="text-primary-600 font-medium hover:underline hidden sm:block">
              View full catalog
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all"
              >
                <Link to={`/product/${product.id}`} className="relative h-48 w-full overflow-hidden bg-slate-100 block">
                  {product.tag && (
                    <div className="absolute top-3 left-3 z-10">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-white/90 text-slate-800 backdrop-blur-sm shadow-sm">
                        {product.tag}
                      </span>
                    </div>
                  )}
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-5 flex flex-col flex-1">
                  <span className="text-xs font-medium text-primary-600 mb-2">{product.category}</span>
                  <Link to={`/product/${product.id}`} className="font-bold text-slate-900 hover:text-primary-600 transition-colors line-clamp-2 mb-2">
                    {product.name}
                  </Link>
                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-lg text-slate-900">{formatRs(product.price)}</span>
                      <span className="text-xs text-slate-500 ml-1">{product.unit}</span>
                    </div>
                    <button
                      aria-label={`Add ${product.name} to cart`}
                      className="p-2 rounded-full border border-slate-200 text-primary-600 hover:bg-primary-50 transition-colors"
                      onClick={(e) => handleAddToCart(product, e)}
                    >
                      <ShoppingCart className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link to="/market" className="block w-full">
              <Button variant="outline" className="w-full">View full catalog</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">How ordering works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: ShoppingCart, title: "1. Fill your basket", desc: "Browse fresh produce and add what you need to your cart." },
              { icon: MessageCircle, title: "2. Send on WhatsApp", desc: "Share your details and we confirm price & delivery directly — no online payment." },
              { icon: Truck, title: "3. Fresh to your door", desc: "We harvest, pack and deliver your order fresh across the valley." },
            ].map((s) => (
              <div key={s.title} className="text-center">
                <div className="w-16 h-16 mx-auto bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-5">
                  <s.icon className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">{s.title}</h3>
                <p className="text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Loved by families across Nepal</h2>
            <p className="text-slate-500">Real words from our happy customers.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Sunita Shrestha", place: "Lalitpur", quote: "The vegetables are so fresh — you can taste the difference. Ordering on WhatsApp is quick and the delivery is always on time." },
              { name: "Bikash Gurung", place: "Kathmandu", quote: "I buy eggs and mustard oil every week. Honest prices, great quality, and I love knowing exactly where my food comes from." },
              { name: "Anita Rai", place: "Bhaktapur", quote: "Their seasonal veggie box is a blessing for our family. Everything arrives clean, fresh and beautifully packed." },
            ].map((t) => (
              <div key={t.name} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 flex flex-col">
                <div className="flex gap-1 mb-4 text-accent-500">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-slate-700 leading-relaxed flex-1">“{t.quote}”</p>
                <div className="mt-5 pt-5 border-t border-slate-100">
                  <p className="font-bold text-slate-900">{t.name}</p>
                  <p className="text-sm text-slate-500">{t.place}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary-900 text-white">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Fresh from our farm, ready for your kitchen</h2>
          <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">Browse the full market and place your first order in minutes.</p>
          <Link to="/market">
            <Button size="lg" variant="accent" className="font-semibold text-primary-950">
              Start Shopping <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
