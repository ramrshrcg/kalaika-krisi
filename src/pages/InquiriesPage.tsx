import { useEffect, useState } from "react";
import { Mail, Phone, MessageSquare, Check } from "lucide-react";
import { api, type Inquiry } from "@/services/api";
import { useToast } from "@/hooks/useToast";

export default function InquiriesPage() {
    const { addToast } = useToast();
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<"all" | "new">("all");

    const load = () => {
        setLoading(true);
        api.listInquiries()
            .then(setInquiries)
            .catch((e) => addToast(e?.message || "Could not load messages."))
            .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const markRead = async (q: Inquiry) => {
        setInquiries((list) => list.map((i) => (i.id === q.id ? { ...i, status: "read" } : i)));
        try {
            await api.updateInquiryStatus(q.id, "read");
        } catch (e: any) {
            addToast(e?.message || "Could not update.");
            load();
        }
    };

    const fmtDate = (s: string) => new Date(s.replace(" ", "T") + "Z").toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
    const list = filter === "new" ? inquiries.filter((i) => i.status === "new") : inquiries;
    const newCount = inquiries.filter((i) => i.status === "new").length;

    return (
        <div className="bg-slate-50 min-h-screen py-10">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Messages</h1>
                        <p className="text-slate-500">Enquiries submitted through the contact form.</p>
                    </div>
                    <div className="flex gap-2">
                        {(["all", "new"] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-colors ${
                                    filter === f ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                                {f}{f === "new" && newCount > 0 ? ` (${newCount})` : ""}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-slate-400">Loading…</div>
                ) : list.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center">
                        <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                        <p className="text-slate-500">No messages{filter === "new" ? " awaiting reply" : ""} yet.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {list.map((q) => (
                            <div
                                key={q.id}
                                className={`bg-white rounded-2xl border shadow-sm p-6 ${q.status === "new" ? "border-primary-200 ring-1 ring-primary-100" : "border-slate-200"}`}
                            >
                                <div className="flex items-start justify-between gap-4 mb-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-slate-900">{q.name}</h3>
                                            {q.status === "new" && <span className="text-[10px] font-bold uppercase bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">New</span>}
                                        </div>
                                        {q.subject && <p className="text-sm font-medium text-slate-600 mt-0.5">{q.subject}</p>}
                                    </div>
                                    <span className="text-xs text-slate-400 whitespace-nowrap">{fmtDate(q.createdAt)}</span>
                                </div>
                                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap mb-4">{q.message}</p>
                                <div className="flex flex-wrap items-center gap-4 text-sm">
                                    {q.email && <a href={`mailto:${q.email}`} className="inline-flex items-center gap-1.5 text-primary-600 hover:underline"><Mail className="w-4 h-4" /> {q.email}</a>}
                                    {q.phone && <a href={`tel:${q.phone}`} className="inline-flex items-center gap-1.5 text-primary-600 hover:underline"><Phone className="w-4 h-4" /> {q.phone}</a>}
                                    {q.status === "new" && (
                                        <button onClick={() => markRead(q)} className="ml-auto inline-flex items-center gap-1.5 text-slate-500 hover:text-green-600 font-medium">
                                            <Check className="w-4 h-4" /> Mark read
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
