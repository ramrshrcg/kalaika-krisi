// Initial product catalogue. Images are served by the frontend from its
// /public/products folder, so the paths below resolve on the website origin.
// This is the single source of truth — the frontend fallback list
// (src/data/products.ts) is generated from it (see scripts/gen-fallback.mjs).

const V = "Vegetables";
const G = "Leafy Greens";
const F = "Fruits";

export const SEED_PRODUCTS = [
  // ---- Farm staples (local images) ----
  {
    name: "Organic Jumla Marsi Rice", price: 250, unit: "per kg", image: "/products/rice.jpg",
    category: "Grain", tag: "Fresh Harvest", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 150,
    description: "Organic Jumla Marsi red rice from the Himalayas of Jumla. Known for its unique aroma, nutty taste and rich antioxidants.",
  },
  {
    name: "Free-Range Kadaknath Chicken", price: 1200, unit: "per bird (est. 1.5kg)", image: "/products/chicken.jpg",
    category: "Livestock", tag: "Catch-Weight", isCatchWeight: 1, estimatedWeight: 1.5, uin: "UIN1234567890", stock: 12,
    description: "Free-range Kadaknath chicken, prized for its distinctive black meat, rich flavour and high protein content.",
  },
  {
    name: "Pure Cold-Pressed Mustard Oil", price: 380, unit: "per Litre", image: "/products/oil.jpg",
    category: "Pantry", tag: "Bestseller", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 45,
    description: "Cold-pressed mustard oil, free from additives. Rich aroma, perfect for everyday Nepali cooking and pickles.",
  },
  {
    name: "Seasonal Organic Vegetable Box", price: 850, unit: "per Box (5kg)", image: "/products/veggies.jpg",
    category: V, tag: "Value Box", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 40,
    description: "A hand-picked 5kg box of the week's freshest seasonal vegetables — great value and always organic.",
  },
  {
    name: "Himalayan Raw Honey", price: 1500, unit: "per kg", image: "/products/honey.jpg",
    category: "Pantry", tag: "Organic", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 60,
    description: "Pure, unprocessed honey collected from Himalayan wildflowers. Rich, floral and full of natural goodness.",
  },
  {
    name: "Farm Fresh Eggs", price: 450, unit: "per crate (30 pcs)", image: "/products/eggs.jpg",
    category: "Livestock", tag: "Daily Need", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 80,
    description: "Farm-fresh eggs collected daily from healthy, free-roaming hens. High in protein and always fresh.",
  },

  // ---- Vegetables ----
  { name: "Fresh Tomatoes (Golbheda)", price: 80, unit: "per kg", image: "/products/tomato.jpg", category: V, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 120, description: "Juicy, vine-ripened tomatoes — perfect for curries, achar and salads." },
  { name: "Potatoes (Aalu)", price: 70, unit: "per kg", image: "/products/potato.jpg", category: V, tag: "Daily Need", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 300, description: "Clean, firm potatoes straight from the field — a kitchen essential." },
  { name: "Red Onions (Pyaj)", price: 110, unit: "per kg", image: "/products/onion.jpg", category: V, tag: "Daily Need", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 200, description: "Firm, pungent red onions that keep well and add depth to every dish." },
  { name: "Carrots (Gajar)", price: 90, unit: "per kg", image: "/products/carrot.jpg", category: V, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 90, description: "Sweet, crunchy carrots — great for cooking, juicing or snacking." },
  { name: "Cauliflower (Cauli)", price: 100, unit: "per kg", image: "/products/cauliflower.jpg", category: V, tag: "Seasonal", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 70, description: "Tight, snow-white cauliflower heads, freshly cut and ready to cook." },
  { name: "Green Cabbage (Banda)", price: 65, unit: "per kg", image: "/products/cabbage.jpg", category: V, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 80, description: "Crisp, dense cabbages — excellent for stir-fries, tarkari and salads." },
  { name: "Broccoli", price: 160, unit: "per kg", image: "/products/broccoli.jpg", category: V, tag: "Premium", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 40, description: "Deep-green broccoli florets, rich in nutrients and freshly harvested." },
  { name: "Cucumber (Kakro)", price: 80, unit: "per kg", image: "/products/cucumber.jpg", category: V, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 60, description: "Cool, crunchy cucumbers — refreshing in salads and raita." },
  { name: "Eggplant / Brinjal (Bhanta)", price: 90, unit: "per kg", image: "/products/eggplant.jpg", category: V, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 55, description: "Glossy purple brinjal, tender and ideal for bhatmas, curries and bharta." },
  { name: "White Radish (Mula)", price: 60, unit: "per kg", image: "/products/radish.jpg", category: V, tag: "Daily Need", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 70, description: "Crisp white radish — a staple for achar, soups and tarkari." },
  { name: "Pumpkin (Pharsi)", price: 70, unit: "per kg", image: "/products/pumpkin.jpg", category: V, tag: "Seasonal", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 45, description: "Sweet, golden pumpkin — delicious in curries and soups." },
  { name: "Okra / Ladyfinger (Bhindi)", price: 120, unit: "per kg", image: "/products/okra.jpg", category: V, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 50, description: "Tender young okra, hand-picked for the best flavour and texture." },
  { name: "Green Beans (Simi)", price: 130, unit: "per kg", image: "/products/beans.jpg", category: V, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 40, description: "Crisp, stringless green beans — snap-fresh and full of flavour." },
  { name: "Green Peas (Kerau)", price: 150, unit: "per kg", image: "/products/peas.jpg", category: V, tag: "Seasonal", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 35, description: "Sweet, tender green peas, freshly shelled and ready to cook." },
  { name: "Garlic (Lasun)", price: 400, unit: "per kg", image: "/products/garlic.jpg", category: V, tag: "Pantry", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 40, description: "Strong, aromatic local garlic — a must for authentic Nepali flavour." },
  { name: "Ginger (Aduwa)", price: 260, unit: "per kg", image: "/products/ginger.jpg", category: V, tag: "Pantry", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 45, description: "Fresh, fibrous ginger with a warm bite — essential for tea and curries." },
  { name: "Green Chillies (Khursani)", price: 180, unit: "per kg", image: "/products/chili.jpg", category: V, tag: "Spicy", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 30, description: "Fiery fresh green chillies — add real heat to pickles and curries." },

  // ---- Leafy Greens ----
  { name: "Spinach (Palungo)", price: 60, unit: "per bundle", image: "/products/spinach.jpg", category: G, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 60, description: "Tender, dark-green spinach bundles — washed and ready to cook." },
  { name: "Coriander (Dhaniya)", price: 30, unit: "per bundle", image: "/products/coriander.jpg", category: G, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 80, description: "Fragrant fresh coriander to garnish and lift any Nepali dish." },
  { name: "Lettuce", price: 120, unit: "per kg", image: "/products/lettuce.jpg", category: G, tag: "Salad", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 25, description: "Crisp, leafy lettuce — perfect for fresh, healthy salads." },

  // ---- Fruits ----
  { name: "Fresh Lemons (Kagati)", price: 200, unit: "per kg", image: "/products/lemon.jpg", category: F, tag: "Fresh", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 50, description: "Zesty, juicy lemons full of vitamin C — great for drinks and cooking." },
  { name: "Himalayan Apples (Syau)", price: 320, unit: "per kg", image: "/products/apple.jpg", category: F, tag: "Seasonal", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 60, description: "Crisp, sweet apples grown in Nepal's high hills — naturally delicious." },
  { name: "Bananas (Kera)", price: 150, unit: "per dozen", image: "/products/banana.jpg", category: F, tag: "Daily Need", isCatchWeight: 0, estimatedWeight: null, uin: null, stock: 70, description: "Naturally ripened local bananas — sweet, soft and energy-packed." },
];
