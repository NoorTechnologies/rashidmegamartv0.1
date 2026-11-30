const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const SESSION_KEY = "rmm-customer-auth-session";

export type CustomerSession = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: { id: string; email?: string; phone?: string; user_metadata?: Record<string, unknown> };
};

type AuthPayload = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: CustomerSession["user"];
};

function ensureConfig() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Account service is not configured. Please contact the store.");
  }
}

function saveSession(payload: AuthPayload): CustomerSession {
  if (!payload.access_token || !payload.refresh_token || !payload.user?.id) {
    throw new Error("Sign-in did not return a valid session. Please try again.");
  }
  const session: CustomerSession = {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (payload.expires_in ?? 3600),
    user: payload.user,
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

async function authRequest<T>(path: string, body: Record<string, unknown>): Promise<T> {
  ensureConfig();
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.msg ?? payload.message ?? payload.error_description ?? "Authentication failed. Please try again.");
  }
  return payload as T;
}

export async function sendEmailOtp(email: string) {
  await authRequest<Record<string, unknown>>("otp", {
    email: email.trim().toLowerCase(),
    create_user: false,
    should_create_user: false,
  });
}

export async function verifyEmailOtp(email: string, token: string) {
  const payload = await authRequest<AuthPayload>("verify", {
    email: email.trim().toLowerCase(),
    token: token.trim(),
    type: "email",
  });
  return saveSession(payload);
}

export async function signUpWithPassword(input: { email: string; password: string; fullName: string }) {
  const payload = await authRequest<AuthPayload>("signup", {
    email: input.email.trim().toLowerCase(),
    password: input.password,
    data: { full_name: input.fullName.trim() },
  });
  return payload.access_token ? saveSession(payload) : null;
}

export async function signInWithPassword(email: string, password: string) {
  const payload = await authRequest<AuthPayload>("token?grant_type=password", {
    email: email.trim().toLowerCase(),
    password,
  });
  return saveSession(payload);
}

export function getCustomerSession(): CustomerSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as CustomerSession;
    return session.access_token && session.refresh_token && session.user?.id ? session : null;
  } catch {
    return null;
  }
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
    return null;
  }
  return saveSession(await response.json() as AuthPayload);
}

export async function getValidCustomerSession() {
  const current = getCustomerSession();
  if (!current) return null;
  if (current.expires_at > Math.floor(Date.now() / 1000) + 60) return current;
  return refreshCustomerSession();
}

export async function signOutCustomer() {
  const session = await getValidCustomerSession();
  if (session) {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
    }).catch(() => undefined);
  }
  if (typeof window !== "undefined") window.localStorage.removeItem(SESSION_KEY);
}

export async function customerRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  ensureConfig();
  let session = await getValidCustomerSession();
  if (!session) throw new Error("Please sign in to view or place your orders.");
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
    let message = "We could not process your order. Please try again.";
    try {
      const parsed = JSON.parse(body);
      message = parsed.message ?? parsed.details ?? message;
    } catch { /* Use the safe fallback. */ }
    throw new Error(message);
  }
  return (body ? JSON.parse(body) : null) as T;
}

export type CustomerOrder = {
  id: string;
  customer_name: string;
  phone: string;
  items: Array<{ name: string; quantity: number; unit_price: number; line_total: number }>;
  subtotal: number;
  payment_preference: "cod" | "upi" | "confirm";
  status: string;
  created_at: string;
  delivery_address: Record<string,string>;
};

export async function createCustomerOrder(input: {
  user_id: string;
  customer_name: string;
  phone: string;
  delivery_address: Record<string, string>;
  items: CustomerOrder["items"];
  subtotal: number;
  payment_preference: "cod" | "upi" | "confirm";
}) {
  const rows = await customerRequest<Array<{ id: string }>>("customer_orders", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(input),
  });
  if (!rows?.[0]?.id) throw new Error("Order was not saved. Please try again.");
  return rows[0];
}


export async function updateCustomerProfile(input: { fullName: string; phone: string }) {
  ensureConfig();
  const session = await getValidCustomerSession();
  if (!session) throw new Error("Your session expired. Please sign in again.");
  const fullName = input.fullName.trim();
  const phone = input.phone.trim();
  if (fullName.length < 2 || fullName.length > 80) throw new Error("Please enter a name between 2 and 80 characters.");
  if (phone && !/^[6-9]\d{9}$/.test(phone)) throw new Error("Please enter a valid 10-digit mobile number.");

  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ data: { ...session.user.user_metadata, full_name: fullName, phone } }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.msg ?? payload.message ?? "Profile update failed. Please try again.");

  const updatedSession: CustomerSession = {
    ...session,
    user: { ...session.user, ...payload, user_metadata: payload.user_metadata ?? { ...session.user.user_metadata, full_name: fullName, phone } },
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
  return updatedSession;
}


export type CustomerAddress = {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  landmark: string;
  city: string;
  state: string;
  postal_code: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

export type CustomerAddressInput = Omit<CustomerAddress, "id" | "user_id" | "created_at" | "updated_at">;

function validateCustomerAddress(input: CustomerAddressInput) {
  if (input.label.trim().length < 1 || input.label.trim().length > 32) throw new Error("Address label must be between 1 and 32 characters.");
  if (input.recipient_name.trim().length < 2 || input.recipient_name.trim().length > 100) throw new Error("Please enter the recipient's full name.");
  if (!/^[6-9]\d{9}$/.test(input.phone)) throw new Error("Please enter a valid 10-digit mobile number.");
  if (input.address_line1.trim().length < 5 || input.address_line1.trim().length > 180) throw new Error("Please enter your house number and street / area.");
  if (input.city.trim().length < 2) throw new Error("Please enter a valid city.");
  if (input.state.trim().length < 2) throw new Error("Please enter a valid state.");
  if (!/^[1-9]\d{5}$/.test(input.postal_code)) throw new Error("Please enter a valid 6-digit PIN code.");
}

export async function getCustomerAddresses(userId: string) {
  return customerRequest<CustomerAddress[]>(
    "customer_addresses?select=*&user_id=eq." + encodeURIComponent(userId) + "&order=is_default.desc,created_at.desc"
  );
}

export async function saveCustomerAddress(input: CustomerAddressInput, addressId?: string) {
  const session = await getValidCustomerSession();
  if (!session) throw new Error("Please sign in again to manage your addresses.");
  const payload = {
    ...input,
    label: input.label.trim(),
    recipient_name: input.recipient_name.trim(),
    phone: input.phone.replace(/\D/g, ""),
    address_line1: input.address_line1.trim(),
    address_line2: input.address_line2.trim(),
    landmark: input.landmark.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
    postal_code: input.postal_code.trim(),
  };
  validateCustomerAddress(payload);
  if (payload.is_default) {
    await customerRequest("customer_addresses?user_id=eq." + encodeURIComponent(session.user.id) + "&is_default=eq.true", {
      method: "PATCH", body: JSON.stringify({ is_default: false }),
    });
  }
  const path = addressId
    ? "customer_addresses?id=eq." + encodeURIComponent(addressId) + "&user_id=eq." + encodeURIComponent(session.user.id)
    : "customer_addresses";
  const rows = await customerRequest<CustomerAddress[]>(path, {
    method: addressId ? "PATCH" : "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ ...payload, user_id: session.user.id }),
  });
  if (!rows?.[0]) throw new Error("Address could not be saved. Please try again.");
  return rows[0];
}

export async function setDefaultCustomerAddress(addressId: string) {
  const session = await getValidCustomerSession();
  if (!session) throw new Error("Please sign in again to manage your addresses.");
  await customerRequest("customer_addresses?user_id=eq." + encodeURIComponent(session.user.id) + "&is_default=eq.true", {
    method: "PATCH", body: JSON.stringify({ is_default: false }),
  });
  const rows = await customerRequest<CustomerAddress[]>(
    "customer_addresses?id=eq." + encodeURIComponent(addressId) + "&user_id=eq." + encodeURIComponent(session.user.id),
    { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ is_default: true }) }
  );
  if (!rows?.[0]) throw new Error("Could not update the default address.");
  return rows[0];
}

export async function deleteCustomerAddress(addressId: string) {
  const session = await getValidCustomerSession();
  if (!session) throw new Error("Please sign in again to manage your addresses.");
  await customerRequest("customer_addresses?id=eq." + encodeURIComponent(addressId) + "&user_id=eq." + encodeURIComponent(session.user.id), {
    method: "DELETE",
  });
}

export async function updateCustomerAvatar(file: File | null) {
  ensureConfig();
  const session = await getValidCustomerSession();
  if (!session) throw new Error("Please sign in again to update your profile photo.");

  const oldPath = typeof session.user.user_metadata?.avatar_path === "string"
    ? session.user.user_metadata.avatar_path
    : null;
  let avatarPath: string | null = null;
  let avatarUrl: string | null = null;

  if (file) {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) throw new Error("Choose a JPG, PNG or WEBP image.");
    if (file.size > 5 * 1024 * 1024) throw new Error("Profile photo must be 5 MB or smaller.");

    avatarPath = `${session.user.id}/avatar`;
    const uploadResponse = await fetch(
      `${SUPABASE_URL}/storage/v1/object/avatars/${avatarPath.split("/").map(encodeURIComponent).join("/")}`,
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": file.type,
          "x-upsert": "true",
          "Cache-Control": "3600",
        },
        body: file,
      }
    );
    if (!uploadResponse.ok) {
      const payload = await uploadResponse.json().catch(() => ({}));
      throw new Error(payload.message ?? payload.error ?? "Photo upload failed. Please try again.");
    }
    avatarUrl = `${SUPABASE_URL}/storage/v1/object/public/avatars/${avatarPath.split("/").map(encodeURIComponent).join("/")}?v=${Date.now()}`;
  }

  const metadata = { ...session.user.user_metadata, avatar_url: avatarUrl, avatar_path: avatarPath };
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ data: metadata }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.msg ?? payload.message ?? "Profile photo could not be saved.");

  const updatedSession: CustomerSession = {
    ...session,
    user: {
      ...session.user,
      ...payload,
      user_metadata: payload.user_metadata ?? metadata,
    },
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));

  if (!file && oldPath) {
    await fetch(`${SUPABASE_URL}/storage/v1/object/avatars/${oldPath.split("/").map(encodeURIComponent).join("/")}`, {
      method: "DELETE",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
    }).catch(() => undefined);
  }

  return updatedSession;
}
