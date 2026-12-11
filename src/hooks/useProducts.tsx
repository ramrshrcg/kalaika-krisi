import { useEffect, useState } from "react";
import { api, type Product } from "@/services/api";
import { FALLBACK_PRODUCTS } from "@/data/products";

interface UseProductsResult {
  products: Product[];
  loading: boolean;
  usingFallback: boolean;
}

// Fetches the public catalogue from the API, falling back to bundled data
// so the storefront is never empty if the backend is unavailable.
export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .listProducts()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else {
          setProducts(FALLBACK_PRODUCTS);
          setUsingFallback(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setProducts(FALLBACK_PRODUCTS);
        setUsingFallback(true);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return { products, loading, usingFallback };
}
