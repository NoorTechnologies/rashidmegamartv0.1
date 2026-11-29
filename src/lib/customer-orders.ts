const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const SESSION_KEY = "rmm-supabase-session";

export type CustomerSession = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: { id: string; phone?: string; user_metadata?: Record<string, unknown> };
};

type AuthResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: CustomerSession["user"];
};

function ensureConfig() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Order service is not configured yet. Please contact the store.");
  }
}

export function getCustomerSession(): CustomerSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as CustomerSession;
    if (!value.access_token || !value.refresh_token || !value.user?.id) return null;
    return value;
  } catch {
    return null;
  }
}

function saveSession(value: AuthResponse) {
  if (!value.access_token || !value.refresh_token || !value.user?.id) {
    throw new Error("We could not create a secure login session. Please try again.");
  }
  const session: CustomerSession = {
    access_token: value.access_token,
    refresh_token: value.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (value.expires_in ?? 3600),
    user: value.user,
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event("rmm-auth-change"));
  return session;
}

async function refreshCustomerSession() {
  ensureConfig();
  const current = getCustomerSession();
  if (!current?.refresh_token) return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: current.refresh_token }),
  });
  if (!response.ok) {
    window.localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event("rmm-auth-change"));
    return null;
  }
  return saveSession(await response.json() as AuthResponse);
}

export async function getValidCustomerSession() {
  const current = getCustomerSession();
  if (!current) return null;
  if (current.expires_at > Math.floor(Date.now() / 1000) + 60) return current;
  return refreshCustomerSession();
}


export async function getValidCustomerSession() {
  const current = getCustomerSession();
  if (!current) return null;
  if (current.expires_at > Math.floor(Date.now() / 1000) + 60) return current;
  return refreshCustomerSession();
}


export async function customerRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  ensureConfig();
  let session = await getValidCustomerSession();
  if (!session) throw new Error("Please sign in to continue.");
  const run = (token: string) => fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  let response = await run(session.access_token);
  if (response.status === 401) {
    session = await refreshCustomerSession();
    if (!session) throw new Error("Your session expired. Please sign in again.");
    response = await run(session.access_token);
  }
  const body = await response.text();
  if (!response.ok) {
    let message = "We could not save your details. Please try again.";
    try {
      const parsed = JSON.parse(body);
      message = parsed.message ?? parsed.details ?? message;
    } catch { /* Keep the safe fallback. */ }
    throw new Error(message);
  }
  return (body ? JSON.parse(body) : null) as T;
}


export type CustomerOrder = {
  id: string; customer_name: string; phone: string; items: Array<{ name: string; quantity: number; unit_price: number; line_total: number }>;
  subtotal: number; payment_preference: "cod" | "upi" | "confirm"; status: string; created_at: string;
};


export async function createCustomerOrder(input: {
  user_id: string; customer_name: string; phone: string;
  delivery_address: Record<string, string>; items: CustomerOrder["items"];
  subtotal: number; payment_preference: "cod" | "upi" | "confirm";
}) {
  const rows = await customerRequest<Array<{ id: string }>>("customer_orders", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(input),
  });
  return rows[0];
}
