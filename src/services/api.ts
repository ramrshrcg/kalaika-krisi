// Thin API client for the Kalika Krishi backend.
// All public pages degrade gracefully: if the API is unreachable, callers can
// fall back to bundled seed data (see MarketPage FALLBACK_PRODUCTS).

// VITE_API_URL may be a full URL (http://localhost:4000) or just a host
// (e.g. Render injects "kalika-krishi-api.onrender.com"); add https:// if the
// scheme is missing, and trim any trailing slash.
// When VITE_API_URL is unset we pick a sensible default: the hosted backend in
// production builds, and the local dev server when running `vite dev`. Setting
// VITE_API_URL always overrides this.
const DEFAULT_API_URL = import.meta.env.DEV
  ? "http://localhost:4000"
  : "https://kalika-krishi-api.onrender.com";
const RAW_API_URL = (import.meta.env.VITE_API_URL as string) || DEFAULT_API_URL;
const API_URL = (/^https?:\/\//.test(RAW_API_URL) ? RAW_API_URL : `https://${RAW_API_URL}`).replace(
  /\/$/,
  ""
);

const TOKEN_KEY = "kalika_krishi_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export interface Product {
  id: number;
  name: string;
  price: number;
  unit: string;
  image: string;
  category: string;
  tag: string;
  isCatchWeight: boolean;
  estimatedWeight: number | null;
  uin: string | null;
  description: string;
  stock: number;
  active: boolean;
  createdAt?: string;
}

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  unit: string;
}

export interface Order {
  id: number;
  reference: string;
  customerName: string;
  phone: string;
  address: string;
  note: string;
  items: OrderItem[];
  total: number;
  channel: string;
  status: "new" | "confirmed" | "delivered" | "cancelled";
  createdAt: string;
}

export interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "new" | "read";
  createdAt: string;
}

// Any authenticated account (staff or customer). Kept the name StaffUser for
// backwards-compatibility with existing imports.
export interface StaffUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "seller" | "customer";
  phone?: string;
  address?: string;
}

export interface DashboardStats {
  total: number;
  newCount: number;
  delivered: number;
  revenue: number;
  products: number;
  inquiries: number;
  byCategory: { name: string; value: number }[];
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth, headers, ...rest } = options;
  const finalHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string>),
  };
  if (auth) {
    const token = getToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...rest, headers: finalHeaders });
  let data: any = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export const api = {
  // -- public ----------------------------------------------------------------
  getConfig: () => request<{ whatsapp: string; phone: string }>("/api/config"),
  listProducts: () => request<Product[]>("/api/products"),
  getProduct: (id: number | string) => request<Product>(`/api/products/${id}`),
  createOrder: (payload: {
    customerName: string;
    phone: string;
    address?: string;
    note?: string;
    channel?: string;
    total: number;
    items: OrderItem[];
  }) =>
    request<Order>("/api/orders", {
      method: "POST",
      auth: true, // links the order to the account when a customer is logged in
      body: JSON.stringify(payload),
    }),
  trackOrder: (reference: string, phone: string) =>
    request<{
      reference: string;
      status: Order["status"];
      total: number;
      createdAt: string;
      customerName: string;
      items: OrderItem[];
    }>(`/api/orders/track?reference=${encodeURIComponent(reference)}&phone=${encodeURIComponent(phone)}`),
  createInquiry: (payload: {
    name: string;
    email?: string;
    phone?: string;
    subject?: string;
    message: string;
  }) =>
    request<Inquiry>("/api/inquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // -- auth ------------------------------------------------------------------
  login: (email: string, password: string) =>
    request<{ token: string; user: StaffUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }) =>
    request<{ token: string; user: StaffUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProfile: (payload: { name?: string; phone?: string; address?: string }) =>
    request<{ user: StaffUser }>("/api/auth/profile", {
      method: "PUT",
      auth: true,
      body: JSON.stringify(payload),
    }),
  myOrders: () => request<Order[]>("/api/orders/mine", { auth: true }),
  me: () => request<{ user: StaffUser }>("/api/auth/me", { auth: true }),
  logout: () => request<{ ok: boolean }>("/api/auth/logout", { method: "POST", auth: true }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>("/api/auth/change-password", {
      method: "POST",
      auth: true,
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // -- staff -----------------------------------------------------------------
  listAllProducts: () => request<Product[]>("/api/products?all=1", { auth: true }),
  createProduct: (p: Partial<Product>) =>
    request<Product>("/api/products", { method: "POST", auth: true, body: JSON.stringify(p) }),
  updateProduct: (id: number, p: Partial<Product>) =>
    request<Product>(`/api/products/${id}`, { method: "PUT", auth: true, body: JSON.stringify(p) }),
  deleteProduct: (id: number) =>
    request<{ ok: boolean }>(`/api/products/${id}`, { method: "DELETE", auth: true }),

  listOrders: (status?: string) =>
    request<Order[]>(`/api/orders${status && status !== "All" ? `?status=${status}` : ""}`, {
      auth: true,
    }),
  updateOrderStatus: (id: number, status: string) =>
    request<Order>(`/api/orders/${id}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify({ status }),
    }),
  stats: () => request<DashboardStats>("/api/orders/stats", { auth: true }),

  listInquiries: () => request<Inquiry[]>("/api/inquiries", { auth: true }),
  updateInquiryStatus: (id: number, status: string) =>
    request<Inquiry>(`/api/inquiries/${id}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify({ status }),
    }),
};

export { ApiError };
