import type { Product } from "@/services/api";

// Alias groups: if a product's text contains any term in a group, the product
// also becomes searchable by every other term in that group. This lets Nepali
// / colloquial / alternate spellings find the right item.
const ALIAS_GROUPS: string[][] = [
    ["vegetable", "vegetables", "veg", "veggie", "tarkari", "sabji", "subji"],
    ["leafy", "greens", "saag", "sag"],
    ["fruit", "fruits", "phalphul"],
    ["potato", "aalu", "alu"],
    ["tomato", "golbheda", "golbhera"],
    ["onion", "pyaj", "pyaz"],
    ["carrot", "gajar"],
    ["cauliflower", "cauli", "kauli"],
    ["cabbage", "banda", "bandakopi"],
    ["cucumber", "kakro", "kakra"],
    ["eggplant", "brinjal", "aubergine", "bhanta", "baigan"],
    ["radish", "mula", "mooli"],
    ["pumpkin", "pharsi", "farsi"],
    ["okra", "ladyfinger", "lady", "finger", "bhindi", "ramtoriya"],
    ["beans", "simi", "bean"],
    ["peas", "kerau", "matar"],
    ["garlic", "lasun", "lahsun"],
    ["ginger", "aduwa", "aduwa"],
    ["chilli", "chili", "chillies", "chilli", "khursani", "pepper"],
    ["spinach", "palungo", "palung"],
    ["coriander", "cilantro", "dhaniya", "dhania"],
    ["lettuce", "salad"],
    ["lemon", "lime", "kagati", "nimbu"],
    ["apple", "syau", "syau"],
    ["banana", "kera", "keera"],
    ["rice", "chamal", "marsi"],
    ["oil", "tel", "mustard"],
    ["honey", "maha", "maha"],
    ["egg", "eggs", "phul", "anda"],
    ["chicken", "kukhura", "poultry", "meat"],
];

// Normalize: lowercase, strip accents, turn punctuation into spaces.
function norm(s: string): string {
    return s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9ऀ-ॿ]+/g, " ")
        .trim();
}

// Build the searchable text for a product, expanded with any matching aliases.
function haystack(p: Product): { name: string; rest: string } {
    const name = norm(p.name);
    const base = norm(`${p.category} ${p.tag} ${p.description}`);
    const all = `${name} ${base}`;
    const extra: string[] = [];
    for (const group of ALIAS_GROUPS) {
        if (group.some((term) => all.includes(term))) {
            extra.push(...group);
        }
    }
    return { name, rest: `${base} ${extra.join(" ")}` };
}

// Returns a relevance score (higher = better); 0 means "no match".
// Every query word must match somewhere (AND), so results stay precise.
export function scoreProduct(product: Product, query: string): number {
    const q = norm(query);
    if (!q) return 1; // empty query matches everything
    const tokens = q.split(" ").filter(Boolean);
    const { name, rest } = haystack(product);

    let score = 0;
    for (const token of tokens) {
        if (name.includes(token)) {
            // Stronger weight for name hits; extra bump if a word starts with it.
            score += 10;
            if (new RegExp(`\\b${token}`).test(name)) score += 4;
        } else if (rest.includes(token)) {
            score += 3;
        } else {
            return 0; // this word matched nothing -> drop the product
        }
    }
    // Small bonus when the whole query is a prefix of the name.
    if (name.startsWith(q)) score += 5;
    return score;
}

export type SortKey = "relevance" | "price-asc" | "price-desc" | "name";

// Filter by query + rank by the chosen sort order.
export function searchAndSort(products: Product[], query: string, sort: SortKey): Product[] {
    const scored = products
        .map((p) => ({ p, s: scoreProduct(p, query) }))
        .filter((x) => x.s > 0);

    scored.sort((a, b) => {
        switch (sort) {
            case "price-asc":
                return a.p.price - b.p.price;
            case "price-desc":
                return b.p.price - a.p.price;
            case "name":
                return a.p.name.localeCompare(b.p.name);
            default:
                // relevance: score desc; equal scores keep catalogue order (stable sort)
                return b.s - a.s;
        }
    });

    return scored.map((x) => x.p);
}
