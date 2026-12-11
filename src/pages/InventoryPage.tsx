import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Package, Search, X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, type Product } from "@/services/api";
import { useToast } from "@/hooks/useToast";
import { formatRs } from "@/config";

const CATEGORIES = ["Vegetables", "Leafy Greens", "Fruits", "Grain", "Pantry", "Livestock", "Dairy"];

type Draft = Partial<Product>;

const EMPTY: Draft = {
    name: "",
    category: "Produce",
    price: 0,
    unit: "per kg",
    image: "",
    tag: "",
    description: "",
    stock: 0,
    isCatchWeight: false,
    estimatedWeight: null,
    uin: "",
    active: true,
};

function stockStatus(stock: number) {
    if (stock <= 0) return { label: "Out of Stock", cls: "bg-red-100 text-red-700" };
    if (stock <= 15) return { label: "Low Stock", cls: "bg-amber-100 text-amber-700" };
    return { label: "In Stock", cls: "bg-green-100 text-green-700" };
}

export default function InventoryPage() {
    const { addToast } = useToast();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [editing, setEditing] = useState<Draft | null>(null);
    const [saving, setSaving] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

    const load = () => {
        setLoading(true);
        api.listAllProducts()
            .then(setProducts)
            .catch((e) => addToast(e?.message || "Could not load products."))
            .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const filtered = products.filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 15).length;
    const outStock = products.filter((p) => p.stock <= 0).length;

    const save = async () => {
        if (!editing) return;
        if (!editing.name?.trim() || !editing.price || editing.price <= 0) {
            addToast("Please enter a name and a valid price.");
            return;
        }
        setSaving(true);
        try {
            if (editing.id) {
                await api.updateProduct(editing.id, editing);
                addToast("✅ Product updated.");
            } else {
                await api.createProduct(editing);
                addToast("✅ Product added.");
            }
            setEditing(null);
            load();
        } catch (e: any) {
            addToast(e?.message || "Could not save product.");
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await api.deleteProduct(deleteTarget.id);
            addToast("Product deleted.");
            setDeleteTarget(null);
            load();
        } catch (e: any) {
            addToast(e?.message || "Could not delete product.");
        }
    };

    const field =
        "w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors text-sm";

    return (
        <div className="bg-slate-50 min-h-screen py-10">
            <div className="container mx-auto px-4 max-w-6xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Products &amp; Inventory</h1>
                        <p className="text-slate-500">Add produce, update stock levels and prices.</p>
                    </div>
                    <Button className="w-full md:w-auto" onClick={() => setEditing({ ...EMPTY })}>
                        <Plus className="w-5 h-5 mr-2" /> Add New Product
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    {[
                        { label: "Total Products", value: products.length, cls: "bg-primary-100 text-primary-600" },
                        { label: "Low Stock", value: lowStock, cls: "bg-amber-100 text-amber-600" },
                        { label: "Out of Stock", value: outStock, cls: "bg-red-100 text-red-600" },
                    ].map((s) => (
                        <div key={s.label} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                            <div className={`p-3 rounded-lg ${s.cls}`}><Package className="w-6 h-6" /></div>
                            <div>
                                <p className="text-sm font-medium text-slate-500">{s.label}</p>
                                <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between gap-4">
                        <h2 className="text-xl font-bold text-slate-800">Current Listings</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search products…"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-sm">
                                    <th className="py-4 px-6 font-semibold">Product</th>
                                    <th className="py-4 px-6 font-semibold">Stock</th>
                                    <th className="py-4 px-6 font-semibold">Price</th>
                                    <th className="py-4 px-6 font-semibold">Status</th>
                                    <th className="py-4 px-6 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={5} className="py-12 text-center text-slate-400">Loading…</td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan={5} className="py-12 text-center text-slate-500">No products found.</td></tr>
                                ) : (
                                    filtered.map((item) => {
                                        const st = stockStatus(item.stock);
                                        return (
                                            <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        {item.image ? (
                                                            <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover border border-slate-100" />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-300"><Package className="w-5 h-5" /></div>
                                                        )}
                                                        <div>
                                                            <p className="font-medium text-slate-900">{item.name}</p>
                                                            <p className="text-xs text-slate-400">{item.category}{!item.active && " · hidden"}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6 text-slate-600">{item.stock}</td>
                                                <td className="py-4 px-6 text-slate-600">{formatRs(item.price)}</td>
                                                <td className="py-4 px-6"><span className={`px-3 py-1 text-xs font-bold rounded-full ${st.cls}`}>{st.label}</span></td>
                                                <td className="py-4 px-6">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => setEditing({ ...item })} className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" aria-label="Edit"><Edit2 className="w-4 h-4" /></button>
                                                        <button onClick={() => setDeleteTarget(item)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Add / Edit modal */}
            {editing && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !saving && setEditing(null)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white rounded-t-3xl">
                            <h3 className="text-xl font-bold text-slate-900">{editing.id ? "Edit Product" : "Add Product"}</h3>
                            <button onClick={() => setEditing(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-lg"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-slate-700">Product name *</label>
                                <input className={field} value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Category</label>
                                    <select className={field} value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Tag / badge</label>
                                    <input className={field} value={editing.tag || ""} placeholder="e.g. Bestseller" onChange={(e) => setEditing({ ...editing, tag: e.target.value })} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Price (Rs.) *</label>
                                    <input type="number" min={0} className={field} value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Unit</label>
                                    <input className={field} value={editing.unit || ""} placeholder="per kg" onChange={(e) => setEditing({ ...editing, unit: e.target.value })} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Stock</label>
                                    <input type="number" min={0} className={field} value={editing.stock ?? 0} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-slate-700">Image URL</label>
                                    <input className={field} value={editing.image || ""} placeholder="/products/rice.jpg or https://…" onChange={(e) => setEditing({ ...editing, image: e.target.value })} />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-slate-700">Description</label>
                                <textarea className={field} rows={3} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                            </div>
                            <div className="flex flex-wrap gap-6 items-center pt-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                                    <input type="checkbox" className="w-4 h-4 accent-primary-600" checked={!!editing.isCatchWeight} onChange={(e) => setEditing({ ...editing, isCatchWeight: e.target.checked })} />
                                    Catch-weight item
                                </label>
                                {editing.isCatchWeight && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-slate-500">Est. weight (kg)</span>
                                        <input type="number" step="0.1" min={0} className={`${field} w-24`} value={editing.estimatedWeight ?? ""} onChange={(e) => setEditing({ ...editing, estimatedWeight: e.target.value === "" ? null : Number(e.target.value) })} />
                                    </div>
                                )}
                                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                                    <input type="checkbox" className="w-4 h-4 accent-primary-600" checked={editing.active ?? true} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                                    Visible in shop
                                </label>
                            </div>
                        </div>
                        <div className="p-6 border-t border-slate-100 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-3xl">
                            <Button variant="ghost" onClick={() => setEditing(null)} disabled={saving}>Cancel</Button>
                            <Button onClick={save} disabled={saving}>{saving ? "Saving…" : editing.id ? "Save Changes" : "Add Product"}</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete confirm */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4"><AlertTriangle className="w-7 h-7" /></div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Delete product?</h3>
                        <p className="text-sm text-slate-500 mb-6">"{deleteTarget.name}" will be permanently removed.</p>
                        <div className="flex gap-3">
                            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                            <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white" onClick={confirmDelete}>Delete</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
