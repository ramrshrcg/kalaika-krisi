import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Search, X } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/useToast";
import { useProducts } from "@/hooks/useProducts";
import { motion } from "framer-motion";
import { formatRs } from "@/config";
import type { Product } from "@/services/api";
import { searchAndSort, type SortKey } from "@/utils/search";

const CATEGORIES = ["All", "Vegetables", "Leafy Greens", "Fruits", "Grain", "Pantry", "Livestock"];

export default function MarketPage() {
    const { addToCart } = useCart();
    const { addToast } = useToast();
    const { products, loading } = useProducts();
    const [activeCategory, setActiveCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sort, setSort] = useState<SortKey>("relevance");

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

    const filteredProducts = useMemo(() => {
        const inCategory = products.filter(
            (p) => activeCategory === "All" || p.category === activeCategory
        );
        return searchAndSort(inCategory, searchQuery, sort);
    }, [products, activeCategory, searchQuery, sort]);

    return (
        <div className="bg-slate-50 min-h-screen py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Farm Market</h1>
                        <p className="text-slate-600 text-lg">Fresh, traceable, and organic — directly from our farm.</p>
                    </div>
                    <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1 sm:flex-none">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search e.g. tomato, aalu, pickle…"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 w-full md:w-72 transition-all"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value as SortKey)}
                            aria-label="Sort products"
                            className="py-2.5 px-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                        >
                            <option value="relevance">Sort: Relevance</option>
                            <option value="price-asc">Price: Low to High</option>
                            <option value="price-desc">Price: High to Low</option>
                            <option value="name">Name: A–Z</option>
                        </select>
                    </div>
                </div>

                {/* Category pills */}
                <div className="flex overflow-x-auto pb-4 mb-6 gap-2 hide-scrollbar">
                    {CATEGORIES.map((category) => (
                        <button
                            key={category}
                            onClick={() => setActiveCategory(category)}
                            className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                                activeCategory === category
                                    ? "bg-primary-600 text-white shadow-md shadow-primary-900/10"
                                    : "bg-white text-slate-600 hover:bg-primary-50 hover:text-primary-700 border border-slate-200"
                            }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Result count */}
                {!loading && (
                    <p className="text-sm text-slate-500 mb-5">
                        {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
                        {searchQuery && <> for “<span className="font-medium text-slate-700">{searchQuery}</span>”</>}
                        {activeCategory !== "All" && <> in {activeCategory}</>}
                    </p>
                )}

                {/* Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
                                <div className="h-56 bg-slate-100" />
                                <div className="p-6 space-y-3">
                                    <div className="h-3 w-16 bg-slate-100 rounded" />
                                    <div className="h-5 w-3/4 bg-slate-100 rounded" />
                                    <div className="h-8 w-1/2 bg-slate-100 rounded mt-6" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-3xl border border-slate-200">
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No products found</h3>
                        <p className="text-slate-500">Try adjusting your search or category.</p>
                        <Button variant="outline" className="mt-6" onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}>
                            Clear Filters
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProducts.map((product, i) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.4) }}
                                className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all"
                            >
                                <Link to={`/product/${product.id}`} className="relative h-56 w-full overflow-hidden bg-slate-100 block">
                                    <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                                        {product.tag && (
                                            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-white/90 text-slate-800 backdrop-blur-sm shadow-sm">
                                                {product.tag}
                                            </span>
                                        )}
                                        {product.isCatchWeight && (
                                            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-amber-100/90 text-amber-800 backdrop-blur-sm shadow-sm">
                                                Catch-Weight
                                            </span>
                                        )}
                                        {product.stock <= 0 && (
                                            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-slate-900/80 text-white backdrop-blur-sm shadow-sm">
                                                Out of stock
                                            </span>
                                        )}
                                    </div>
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        loading="lazy"
                                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/products/veggies.jpg"; }}
                                        className={`object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ${product.stock <= 0 ? "opacity-60" : ""}`}
                                    />
                                </Link>
                                <div className="p-6 flex flex-col flex-1">
                                    <span className="text-xs font-bold tracking-wider text-primary-600 mb-2 uppercase">{product.category}</span>
                                    <Link to={`/product/${product.id}`} className="text-xl font-bold text-slate-900 hover:text-primary-600 transition-colors line-clamp-2 mb-3">
                                        {product.name}
                                    </Link>
                                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                                        <div>
                                            <span className="font-extrabold text-2xl text-slate-900">{formatRs(product.price)}</span>
                                            <span className="text-xs font-medium text-slate-500 block">{product.unit}</span>
                                        </div>
                                        <button
                                            aria-label={`Add ${product.name} to cart`}
                                            disabled={product.stock <= 0}
                                            className="p-3 rounded-xl border border-slate-200 text-primary-600 hover:bg-primary-50 hover:border-primary-200 transition-colors group-hover:bg-primary-600 group-hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:group-hover:bg-transparent disabled:group-hover:text-primary-600"
                                            onClick={(e) => handleAddToCart(product, e)}
                                        >
                                            <ShoppingCart className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
