import { MessageCircle } from "lucide-react";
import { FARM, whatsappLink } from "@/config";

// Floating "chat on WhatsApp" button shown on the public storefront.
export function WhatsAppButton() {
    return (
        <a
            href={whatsappLink(`Hello ${FARM.name} 🌱, I'd like to ask about your products.`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full shadow-lg shadow-green-900/20 pl-3.5 pr-4 py-3 transition-all hover:pr-5"
        >
            <MessageCircle className="w-6 h-6 shrink-0" />
            <span className="max-w-0 overflow-hidden whitespace-nowrap font-semibold text-sm transition-all duration-300 group-hover:max-w-[140px] group-hover:ml-1">
                Chat with us
            </span>
        </a>
    );
}
