"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound, ShoppingBag,
  Package, LogOut, ChevronRight, ShieldCheck, Clock3, MapPin,
  Headset, Truck, CreditCard, Store, Camera, UploadCloud, X
} from "lucide-react";
import {
  signInWithPassword, signUpWithPassword, getValidCustomerSession,
  signOutCustomer, customerRequest, updateCustomerProfile, getCustomerAddresses,
  saveCustomerAddress, deleteCustomerAddress, setDefaultCustomerAddress, updateCustomerAvatar,
  type CustomerSession, type CustomerOrder, type CustomerAddress, type CustomerAddressInput
} from "@/lib/customer-orders";

const formatPrice = (amount: number) => new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
const statusLabel: Record<string,string> = {
  pending_confirmation:"Waiting for confirmation",
  confirmed:"Order confirmed",
  preparing:"Preparing your order",
  out_for_delivery:"Out for delivery",
  delivered:"Delivered",
  cancelled:"Cancelled",
};
const statusTone: Record<string,string> = {
  pending_confirmation:"bg-amber-50 text-amber-800",
  confirmed:"bg-blue-50 text-blue-800",
  preparing:"bg-violet-50 text-violet-800",
  out_for_delivery:"bg-sky-50 text-sky-800",
  delivered:"bg-green-50 text-green-800",
  cancelled:"bg-red-50 text-red-700",
};

export default function AccountPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [avatarMessage, setAvatarMessage] = useState("");
  const [avatarDragging, setAvatarDragging] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [addressesOpen, setAddressesOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [moreTopic, setMoreTopic] = useState<"delivery" | "payment" | "orders" | "store" | null>(null);
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState("");
  const [addressMessage, setAddressMessage] = useState("");
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressDraft, setAddressDraft] = useState<CustomerAddressInput>({
    label: "Home", recipient_name: "", phone: "", address_line1: "", address_line2: "",
    landmark: "", city: "Rewa", state: "Madhya Pradesh", postal_code: "", is_default: false,
  });

  useEffect(() => {
    let active = true;
    getValidCustomerSession().then(async (session) => {
      if (!active) return;
      setCustomer(session);
      if (session?.user.email) setEmail(session.user.email);
      if (session?.user.user_metadata?.full_name) {
        const savedName = String(session.user.user_metadata.full_name);
        setName(savedName);
        setProfileName(savedName);
      }
      if (session?.user.user_metadata?.phone) setProfilePhone(String(session.user.user_metadata.phone));
      if (typeof session?.user.user_metadata?.avatar_url === "string") setAvatarUrl(session.user.user_metadata.avatar_url);
      if (session?.user.id) {
        try {
          const savedAddresses = await getCustomerAddresses(session.user.id);
          if (active) setAddresses(savedAddresses);
        } catch {
          if (active) setAddressError("Saved addresses could not be loaded. Please try again.");
        }
        try {
          const result = await customerRequest<CustomerOrder[]>(
            `customer_orders?select=id,items,subtotal,status,created_at&user_id=eq.${encodeURIComponent(session.user.id)}&order=created_at.desc&limit=50`
          );
          if (active) setOrders(result);
        } catch {
          if (active) setOrders([]);
        }
      }
    }).catch(() => {
      if (active) setCustomer(null);
    }).finally(() => {
      if (active) setChecking(false);
    });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "signup") {
        const session = await signUpWithPassword({ email, password, fullName: name });
        if (!session) {
          setMessage("Account request received. Open the confirmation link in your email, then sign in here. No OTP is required.");
          setMode("signin");
          setPassword("");
          return;
        }
        setCustomer(session);
      } else {
        const session = await signInWithPassword(email, password);
        setCustomer(session);
      }
      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/orders";
      window.location.assign(safeNext);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We could not complete your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }


  async function handleAvatarFile(file?: File) {
    if (!file) return;
    setAvatarError("");
    setAvatarMessage("");
    setAvatarBusy(true);
    try {
      const updated = await updateCustomerAvatar(file);
      setCustomer(updated);
      const nextAvatar = updated.user.user_metadata?.avatar_url;
      setAvatarUrl(typeof nextAvatar === "string" ? nextAvatar : null);
      setAvatarMessage("Profile photo saved successfully.");
    } catch (reason) {
      setAvatarError(reason instanceof Error ? reason.message : "Photo upload failed. Please try again.");
    } finally {
      setAvatarBusy(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  }

  async function handleAvatarRemove() {
    setAvatarError("");
    setAvatarMessage("");
    setAvatarBusy(true);
    try {
      const updated = await updateCustomerAvatar(null);
      setCustomer(updated);
      setAvatarUrl(null);
      setAvatarMessage("Profile photo removed.");
    } catch (reason) {
      setAvatarError(reason instanceof Error ? reason.message : "Photo could not be removed.");
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileError("");
    setProfileMessage("");
    try {
      const updated = await updateCustomerProfile({ fullName: profileName, phone: profilePhone });
      setCustomer(updated);
      setName(String(updated.user.user_metadata?.full_name || profileName.trim()));
      setProfileMessage("Your profile has been updated successfully.");
    } catch (reason) {
      setProfileError(reason instanceof Error ? reason.message : "We could not update your profile. Please try again.");
    } finally {
      setProfileBusy(false);
    }
  }

  function resetAddressForm() {
    setEditingAddressId(null);
    setAddressDraft({
      label: "Home", recipient_name: profileName || name || "", phone: profilePhone || "",
      address_line1: "", address_line2: "", landmark: "", city: "Rewa",
      state: "Madhya Pradesh", postal_code: "", is_default: addresses.length === 0,
    });
    setAddressError("");
    setAddressMessage("");
    setAddressFormOpen(true);
  }

  function editAddress(address: CustomerAddress) {
    setEditingAddressId(address.id);
    setAddressDraft({
      label: address.label, recipient_name: address.recipient_name, phone: address.phone,
      address_line1: address.address_line1, address_line2: address.address_line2,
      landmark: address.landmark, city: address.city, state: address.state,
      postal_code: address.postal_code, is_default: address.is_default,
    });
    setAddressError("");
    setAddressMessage("");
    setAddressFormOpen(true);
  }

  async function handleAddressSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddressSaving(true);
    setAddressError("");
    setAddressMessage("");
    try {
      const saveInput = { ...addressDraft, is_default: addressDraft.is_default || addresses.length === 0 };
      const saved = await saveCustomerAddress(saveInput, editingAddressId || undefined);
      setAddresses(current => {
        const next = editingAddressId ? current.map(item => item.id === saved.id ? saved : item) : [...current, saved];
        return next.map(item => ({ ...item, is_default: item.id === saved.id ? saved.is_default : (saved.is_default ? false : item.is_default) }))
          .sort((a,b) => Number(b.is_default) - Number(a.is_default));
      });
      setAddressFormOpen(false);
      setEditingAddressId(null);
      setAddressMessage("Address saved successfully.");
    } catch (reason) {
      setAddressError(reason instanceof Error ? reason.message : "Address could not be saved.");
    } finally {
      setAddressSaving(false);
    }
  }

  async function handleAddressDelete(addressId: string) {
    if (!window.confirm("Delete this saved address?")) return;
    setAddressError("");
    try {
      await deleteCustomerAddress(addressId);
      let next = addresses.filter(item => item.id !== addressId);
      if (!next.some(item => item.is_default) && next[0]) {
        await setDefaultCustomerAddress(next[0].id);
        next = next.map(item => ({ ...item, is_default: item.id === next[0].id }));
      }
      setAddresses(next);
      setAddressMessage("Address deleted.");
    } catch (reason) {
      setAddressError(reason instanceof Error ? reason.message : "Address could not be deleted.");
    }
  }

  async function handleMakeDefault(addressId: string) {
    setAddressError("");
    try {
      await setDefaultCustomerAddress(addressId);
      setAddresses(current => current.map(item => ({ ...item, is_default: item.id === addressId })));
      setAddressMessage("Default delivery address updated.");
    } catch (reason) {
      setAddressError(reason instanceof Error ? reason.message : "Default address could not be updated.");
    }
  }

  async function handleSignOut() {
    setBusy(true);
    await signOutCustomer();
    setCustomer(null);
    setOrders([]);
    setPassword("");
    setMode("signin");
    setMessage("You have been signed out.");
    setBusy(false);
  }

  if (checking) {
    return <main className="min-h-[70vh] bg-[#FAF7EF] px-4 py-10 pb-32"><div className="mx-auto max-w-md animate-pulse rounded-3xl bg-white p-7"><div className="h-5 w-36 rounded bg-[#E8DFD1]"/><div className="mt-4 h-3 w-full rounded bg-[#F1EBDD]"/><div className="mt-6 h-12 rounded-xl bg-[#F1EBDD]"/></div></main>;
  }

  if (customer) {
    const displayName = name || String(customer.user.user_metadata?.full_name || "Customer");
    const initials = displayName.trim().charAt(0).toUpperCase() || "N";
    const accountRows = [
      { title: "My Orders", description: "Track and manage orders", href: "/orders", Icon: Package },
      { title: "Edit Profile", description: "Update your name and mobile number", href: "#edit-profile", Icon: UserRound },
      { title: "Saved Addresses", description: "Manage your delivery locations", href: "#saved-addresses", Icon: MapPin },
    ];

    return (
      <main className="min-h-[75vh] bg-[#FAF7EF] px-3 py-5 pb-32 text-[#202124] sm:px-5 sm:py-8">
        <section className="mx-auto w-full max-w-3xl overflow-hidden rounded-[22px] border border-[#E8DFD1] bg-white shadow-sm">
          <div className="px-3 pt-3 sm:px-4">
            <h1 className="text-[15px] font-bold tracking-tight text-[#202124]">My Account</h1>
          </div>

          <div className="flex items-center gap-3 px-3 pb-3 pt-2 sm:px-4">
            <div className="relative flex size-[58px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#F3E7E8] text-[20px] font-semibold text-[#963846] shadow-[0_0_0_1px_#E8DFD1]">
              {avatarUrl ? <img src={avatarUrl} alt="Your profile" className="size-full object-cover" /> : initials}
              <button type="button" onClick={() => avatarInputRef.current?.click()} aria-label="Change profile photo" className="absolute inset-x-0 bottom-0 flex h-5 items-center justify-center bg-black/55 text-white">
                <Camera size={12}/>
              </button>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[14px] font-bold leading-5 text-[#202124]">Welcome back, {displayName}!</h2>
              <p className="text-[11px] text-[#686868]">{customer.user.email || "Customer account"}</p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#168447]">Personalise your account</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#06351F] px-2.5 py-1 text-[10px] font-semibold text-[#16C76A]">Active</span>
          </div>

          <div className="px-3 pb-3 sm:px-4">
            <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp" capture="user" className="hidden" onChange={event => handleAvatarFile(event.target.files?.[0])}/>
            <div
              onDragOver={event => { event.preventDefault(); setAvatarDragging(true); }}
              onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setAvatarDragging(false); }}
              onDrop={event => { event.preventDefault(); setAvatarDragging(false); handleAvatarFile(event.dataTransfer.files?.[0]); }}
              className={"rounded-2xl border border-dashed px-3 py-3 transition-colors " + (avatarDragging ? "border-[#168447] bg-[#EAF3E6]" : "border-[#D8CBB8] bg-[#FFFEFB]")}
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3E6] text-[#168447]"><UploadCloud size={18}/></span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-[#29231F]">Add your profile photo</p>
                  <p className="mt-0.5 text-[10px] text-[#817A74]">Drag & drop here or choose from your device · JPG, PNG, WEBP · Max 5 MB</p>
                </div>
                <button type="button" disabled={avatarBusy} onClick={() => avatarInputRef.current?.click()} className="min-h-9 shrink-0 rounded-xl bg-[#168447] px-3 text-[10px] font-bold text-white disabled:opacity-60">{avatarBusy ? "Saving…" : "Upload"}</button>
              </div>
              {avatarUrl && <button type="button" disabled={avatarBusy} onClick={handleAvatarRemove} className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-red-600 disabled:opacity-60"><X size={12}/> Remove photo</button>}
              {avatarError && <p role="alert" className="mt-2 text-[10px] text-red-700">{avatarError}</p>}
              {avatarMessage && <p role="status" className="mt-2 text-[10px] text-[#315F35]">{avatarMessage}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 px-3 pb-4 pt-1 sm:px-4">
            <Link href="/orders" className="rounded-2xl border border-[#E8DFD1] bg-[#FFFEFB] px-3 py-3 text-center transition hover:border-[#B8D5BD] hover:bg-[#F7FBF6]">
              <strong className="block text-xl font-black tabular-nums text-[#202124]">{String(orders.length).padStart(2, "0")}</strong>
              <span className="mt-1 block text-[11px] font-semibold text-[#686868]">Your Orders</span>
            </Link>
            <button type="button" onClick={() => setAddressesOpen(value => !value)} className="rounded-2xl border border-[#E8DFD1] bg-[#FFFEFB] px-3 py-3 text-center transition hover:border-[#B8D5BD] hover:bg-[#F7FBF6]">
              <strong className="block text-xl font-black tabular-nums text-[#202124]">{String(addresses.length).padStart(2, "0")}</strong>
              <span className="mt-1 block text-[11px] font-semibold text-[#686868]">Saved Addresses</span>
            </button>
          </div>

          <div className="px-3 pb-2 sm:px-4">
            <div className="space-y-0.5">
              {accountRows.map(({ title, description, href, Icon }) => {
                const content = (
                  <>
                    <span className="flex w-[17px] shrink-0 items-center justify-center text-[#A83D50]">
                      <Icon size={17} strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-[13px] font-bold leading-[18px] text-[#29231F]">{title}</strong>
                      <small className="block text-[10px] leading-[15px] text-[#817A74]">{description}</small>
                    </span>
                    <ChevronRight size={17} className="shrink-0 text-[#817A74] transition group-hover:translate-x-0.5" />
                  </>
                );
                return title === "Edit Profile" ? (
                  <button key={title} type="button" aria-expanded={profileOpen} aria-controls="edit-profile" onClick={() => { setProfileOpen(value => !value); setProfileMessage(""); setProfileError(""); }} className="group flex min-h-[51px] w-full items-center gap-3 rounded-lg py-1.5 text-left transition hover:bg-[#FAF7EF]">
                    {content}
                  </button>
                ) : title === "Saved Addresses" ? (
                  <button key={title} type="button" aria-expanded={addressesOpen} aria-controls="saved-addresses" onClick={() => { setAddressesOpen(value => !value); setAddressMessage(""); setAddressError(""); }} className="group flex min-h-[51px] w-full items-center gap-3 rounded-lg py-1.5 text-left transition hover:bg-[#FAF7EF]">
                    {content}
                  </button>
                ) : (
                  <Link key={title} href={href} className="group flex min-h-[51px] items-center gap-3 rounded-lg py-1.5 transition hover:bg-[#FAF7EF]">
                    {content}
                  </Link>
                );
              })}

              {profileOpen && (
                <form id="edit-profile" onSubmit={handleProfileSave} className="my-3 rounded-2xl border border-[#E8DFD1] bg-[#FFFEFB] p-4">
                  <div className="mb-3">
                    <h2 className="text-sm font-bold text-[#29231F]">Edit Profile</h2>
                    <p className="mt-1 text-[11px] text-[#817A74]">Keep your account and delivery contact details up to date.</p>
                  </div>
                  <label className="mb-3 block text-xs font-semibold text-[#30251F]">Full name
                    <input required minLength={2} maxLength={80} autoComplete="name" value={profileName} onChange={event => setProfileName(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#E8DFD1] bg-white px-3 text-sm outline-none focus:border-[#168447]" placeholder="Your full name" />
                  </label>
                  <label className="mb-3 block text-xs font-semibold text-[#30251F]">Email address
                    <input type="email" value={customer.user.email || ""} readOnly className="mt-1.5 min-h-11 w-full cursor-not-allowed rounded-xl border border-[#E8DFD1] bg-[#F5F2EA] px-3 text-sm text-[#817A74] outline-none" />
                    <span className="mt-1 block text-[10px] font-normal text-[#817A74]">Email address cannot be changed here.</span>
                  </label>
                  <label className="mb-3 block text-xs font-semibold text-[#30251F]">Mobile number
                    <input type="tel" inputMode="numeric" autoComplete="tel" maxLength={10} pattern="[6-9][0-9]{9}" value={profilePhone} onChange={event => setProfilePhone(event.target.value.replace(/\D/g, "").slice(0, 10))} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#E8DFD1] bg-white px-3 text-sm outline-none focus:border-[#168447]" placeholder="Enter 10-digit mobile number" />
                    <span className="mt-1 block text-[10px] font-normal text-[#817A74]">Enter 10 digits starting with 6, 7, 8 or 9.</span>
                  </label>
                  {profileError && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{profileError}</p>}
                  {profileMessage && <p role="status" className="mb-3 rounded-lg bg-[#EAF3E6] px-3 py-2 text-xs text-[#315F35]">{profileMessage}</p>}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setProfileOpen(false)} className="min-h-10 flex-1 rounded-xl border border-[#E8DFD1] px-3 text-xs font-bold text-[#5F574E]">Close</button>
                    <button type="submit" disabled={profileBusy} className="min-h-10 flex-1 rounded-xl bg-[#168447] px-3 text-xs font-bold text-white disabled:opacity-60">{profileBusy ? "Saving…" : "Save changes"}</button>
                  </div>
                </form>
              )}

              {addressesOpen && (
                <section id="saved-addresses" className="my-3 rounded-2xl border border-[#E8DFD1] bg-[#FFFEFB] p-3 sm:p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-[#29231F]">Saved Addresses</h2>
                      <p className="mt-1 text-[11px] text-[#817A74]">Add and manage your delivery locations.</p>
                    </div>
                    <button type="button" onClick={resetAddressForm} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#168447] px-3 text-[11px] font-bold text-white"><span className="text-base leading-none">+</span> Add New</button>
                  </div>
                  {addressError && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{addressError}</p>}
                  {addressMessage && <p role="status" className="mb-3 rounded-lg bg-[#EAF3E6] px-3 py-2 text-xs text-[#315F35]">{addressMessage}</p>}
                  {addresses.length === 0 && !addressFormOpen ? (
                    <div className="rounded-xl border border-dashed border-[#D8CBB8] px-4 py-6 text-center">
                      <MapPin className="mx-auto text-[#A83D50]" size={24} />
                      <p className="mt-2 text-xs font-bold text-[#29231F]">No saved addresses yet</p>
                      <p className="mt-1 text-[11px] text-[#817A74]">Add your home or work address for faster checkout.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {addresses.map(address => (
                        <article key={address.id} className="rounded-xl border border-[#E8DFD1] bg-white p-3">
                          <div className="flex items-start gap-2">
                            <MapPin size={16} className="mt-0.5 shrink-0 text-[#A83D50]" />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <strong className="text-xs font-bold text-[#29231F]">{address.label}</strong>
                                {address.is_default && <span className="rounded-full bg-[#EAF3E6] px-2 py-0.5 text-[9px] font-bold text-[#315F35]">Default</span>}
                              </div>
                              <p className="mt-1 text-[11px] font-semibold text-[#514A42]">{address.recipient_name} · {address.phone}</p>
                              <p className="mt-1 break-words text-[11px] leading-5 text-[#817A74]">{[address.address_line1,address.address_line2,address.landmark,address.city,address.state,address.postal_code].filter(Boolean).join(", ")}</p>
                              <div className="mt-2 flex flex-wrap gap-3">
                                {!address.is_default && <button type="button" onClick={() => handleMakeDefault(address.id)} className="text-[10px] font-bold text-[#168447]">Make default</button>}
                                <button type="button" onClick={() => editAddress(address)} className="text-[10px] font-bold text-[#5F574E]">Edit</button>
                                <button type="button" onClick={() => handleAddressDelete(address.id)} className="text-[10px] font-bold text-red-600">Delete</button>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                  {addressFormOpen && (
                    <form onSubmit={handleAddressSave} className="mt-3 rounded-xl border border-[#D8CBB8] bg-white p-3">
                      <h3 className="mb-3 text-xs font-bold text-[#29231F]">{editingAddressId ? "Edit address" : "Add a new address"}</h3>
                      <div className="mb-3 grid grid-cols-3 gap-2">
                        {(["Home","Work","Other"] as const).map(label => <button key={label} type="button" onClick={() => setAddressDraft(current => ({...current,label}))} className={"min-h-9 rounded-lg border text-[11px] font-bold "+(addressDraft.label===label?"border-[#168447] bg-[#EAF3E6] text-[#315F35]":"border-[#E8DFD1] text-[#817A74]")}>{label}</button>)}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <label className="text-[10px] font-semibold text-[#514A42]">Full name *
                          <input required minLength={2} maxLength={100} value={addressDraft.recipient_name} onChange={e=>setAddressDraft(v=>({...v,recipient_name:e.target.value}))} className="mt-1 min-h-10 w-full rounded-lg border border-[#E8DFD1] px-3 text-xs outline-none focus:border-[#168447]" />
                        </label>
                        <label className="text-[10px] font-semibold text-[#514A42]">Mobile number *
                          <input required type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={addressDraft.phone} onChange={e=>setAddressDraft(v=>({...v,phone:e.target.value.replace(/\D/g,"").slice(0,10)}))} className="mt-1 min-h-10 w-full rounded-lg border border-[#E8DFD1] px-3 text-xs outline-none focus:border-[#168447]" placeholder="10-digit number" />
                        </label>
                        <label className="text-[10px] font-semibold text-[#514A42] sm:col-span-2">House no., building, street / area *
                          <input required minLength={5} maxLength={180} autoComplete="street-address" value={addressDraft.address_line1} onChange={e=>setAddressDraft(v=>({...v,address_line1:e.target.value}))} className="mt-1 min-h-10 w-full rounded-lg border border-[#E8DFD1] px-3 text-xs outline-none focus:border-[#168447]" placeholder="House no. and street / area" />
                        </label>
                        <label className="text-[10px] font-semibold text-[#514A42]">Apartment / locality
                          <input maxLength={180} value={addressDraft.address_line2} onChange={e=>setAddressDraft(v=>({...v,address_line2:e.target.value}))} className="mt-1 min-h-10 w-full rounded-lg border border-[#E8DFD1] px-3 text-xs outline-none focus:border-[#168447]" />
                        </label>
                        <label className="text-[10px] font-semibold text-[#514A42]">Landmark
                          <input maxLength={120} value={addressDraft.landmark} onChange={e=>setAddressDraft(v=>({...v,landmark:e.target.value}))} className="mt-1 min-h-10 w-full rounded-lg border border-[#E8DFD1] px-3 text-xs outline-none focus:border-[#168447]" />
                        </label>
                        <label className="text-[10px] font-semibold text-[#514A42]">City *
                          <input required minLength={2} maxLength={80} value={addressDraft.city} onChange={e=>setAddressDraft(v=>({...v,city:e.target.value}))} className="mt-1 min-h-10 w-full rounded-lg border border-[#E8DFD1] px-3 text-xs outline-none focus:border-[#168447]" />
                        </label>
                        <label className="text-[10px] font-semibold text-[#514A42]">State *
                          <input required minLength={2} maxLength={80} value={addressDraft.state} onChange={e=>setAddressDraft(v=>({...v,state:e.target.value}))} className="mt-1 min-h-10 w-full rounded-lg border border-[#E8DFD1] px-3 text-xs outline-none focus:border-[#168447]" />
                        </label>
                        <label className="text-[10px] font-semibold text-[#514A42] sm:col-span-2">PIN code *
                          <input required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} value={addressDraft.postal_code} onChange={e=>setAddressDraft(v=>({...v,postal_code:e.target.value.replace(/\D/g,"").slice(0,6)}))} className="mt-1 min-h-10 w-full rounded-lg border border-[#E8DFD1] px-3 text-xs outline-none focus:border-[#168447]" placeholder="6-digit PIN code" />
                        </label>
                      </div>
                      <label className="mt-3 flex items-center gap-2 text-[11px] font-medium text-[#514A42]">
                        <input type="checkbox" checked={addressDraft.is_default} onChange={e=>setAddressDraft(v=>({...v,is_default:e.target.checked}))} className="size-4 accent-[#168447]" />
                        Set as default delivery address
                      </label>
                      {addressError && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{addressError}</p>}
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={()=>setAddressFormOpen(false)} className="min-h-10 flex-1 rounded-lg border border-[#E8DFD1] text-[11px] font-bold text-[#5F574E]">Cancel</button>
                        <button type="submit" disabled={addressSaving} className="min-h-10 flex-1 rounded-lg bg-[#168447] text-[11px] font-bold text-white disabled:opacity-60">{addressSaving?"Saving…":"Save address"}</button>
                      </div>
                    </form>
                  )}
                </section>
              )}
              <section aria-labelledby="account-more-title" className="my-4 rounded-[22px] border border-[#E8DFD1] bg-white p-4 shadow-sm sm:p-5">
                <button type="button" aria-expanded={moreOpen} aria-controls="account-more-content" onClick={() => setMoreOpen(value => !value)} className="flex w-full items-center gap-3 text-left">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-[#FFF3E5] text-[#B66A2B]"><ShieldCheck size={19}/></span>
                  <span className="min-w-0 flex-1">
                    <strong id="account-more-title" className="block text-sm font-extrabold text-[#202124]">More</strong>
                    <span className="mt-0.5 block text-[11px] text-[#77736D]">Store information, delivery and payment details.</span>
                  </span>
                  <ChevronRight size={18} className={"shrink-0 text-[#817A74] transition-transform "+(moreOpen ? "rotate-90" : "")}/>
                </button>
                {moreOpen && (
                  <div id="account-more-content" className="mt-3 space-y-2">
                    {([
                      {id:"delivery",title:"Delivery Information",description:"Delivery coverage and free delivery details",Icon:Truck},
                      {id:"payment",title:"Payment Methods",description:"Available ways to pay for your order",Icon:CreditCard},
                      {id:"orders",title:"Order & Confirmation",description:"How order confirmation works",Icon:Clock3},
                      {id:"store",title:"About Rashid Mega Mart",description:"Our store and customer support details",Icon:Store},
                    ] as const).map(({id,title,description,Icon}) => (
                      <button key={id} type="button" aria-expanded={moreTopic===id} onClick={() => setMoreTopic(current => current===id ? null : id)} className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-[#EEE8DE] bg-[#FFFEFB] px-3 py-2 text-left transition hover:border-[#C9DDC9] hover:bg-[#F8FBF6]">
                        <Icon size={17} className="shrink-0 text-[#168447]"/>
                        <span className="min-w-0 flex-1">
                          <strong className="block text-xs font-bold text-[#29231F]">{title}</strong>
                          <small className="mt-0.5 block text-[10px] text-[#817A74]">{description}</small>
                        </span>
                        <ChevronRight size={15} className={"shrink-0 text-[#817A74] transition-transform "+(moreTopic===id ? "rotate-90" : "")}/>
                      </button>
                    ))}
                    {moreTopic && (
                      <div className="rounded-xl border border-[#DCEBDD] bg-[#F7FBF6] p-3 text-[11px] leading-5 text-[#514A42]">
                        {moreTopic === "delivery" && <><strong className="block text-xs text-[#245B34]">Delivery across Rewa</strong>Rashid Mega Mart delivers across Rewa. Free delivery is available up to 5 KM. For locations beyond 5 KM, please contact our team to confirm delivery availability and any applicable charges.</>}
                        {moreTopic === "payment" && <><strong className="block text-xs text-[#245B34]">Pay when your order arrives</strong>Cash on Delivery (COD) and UPI on delivery are available. Please confirm the preferred payment method with the store when your order is approved.</>}
                        {moreTopic === "orders" && <><strong className="block text-xs text-[#245B34]">Your order is confirmed by our store team</strong>Placing an order sends a request to Rashid Mega Mart. The order becomes confirmed after store approval. You can check order updates in My Orders or contact support with your order ID.</>}
                        {moreTopic === "store" && <><strong className="block text-xs text-[#245B34]">Rashid Mega Mart</strong>Ghoghar, Rewa, Madhya Pradesh. For product, delivery or order assistance, contact us on WhatsApp at +91 89625 31603 or email rashidmohammad11197@gmail.com.</>}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section aria-labelledby="account-support-title" className="my-4 rounded-[22px] border border-white/80 bg-[linear-gradient(145deg,rgba(255,255,255,.94),rgba(247,250,245,.78))] p-4 shadow-[0_14px_40px_rgba(45,55,45,.08)] backdrop-blur-xl sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-[#EAF3E9] text-[#168447]"><Headset size={19}/></span>
                  <div>
                    <h2 id="account-support-title" className="text-sm font-extrabold text-[#202124]">Help &amp; Support</h2>
                    <p className="mt-0.5 text-[11px] text-[#77736D]">Talk to our store team, your way.</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" aria-label="Chat with Rashid Mega Mart on WhatsApp" className="flex min-h-[94px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#DCEBDD] bg-white/90 px-2 py-2 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]">
                    <Image src="/Whatsapp-3d.svg" alt="WhatsApp" width={28} height={28} className="size-7 object-contain"/>
                    <span className="text-[11px] font-extrabold text-[#168447]">WhatsApp</span>
                    <span className="text-[9px] font-medium leading-3 text-[#77736D]">Just one message, and your groceries are on the way!</span>
                  </a>
                  <a href="tel:+918962531603" aria-label="Call Rashid Mega Mart" className="flex min-h-[94px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#DCE5F5] bg-white/90 px-2 py-2 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]">
                    <Image src="/Call-3d.svg" alt="Call" width={32} height={32} className="size-8 object-contain"/>
                    <span className="text-[11px] font-extrabold text-[#2867C7]">Call Us</span>
                    <span className="text-[9px] font-medium leading-3 text-[#77736D]">One call, and our team is ready to help!</span>
                  </a>
                  <a href="mailto:rashidmohammad11197@gmail.com?subject=Rashid%20Mega%20Mart%20%E2%80%93%20Customer%20Support%20Request&body=Hello%20Rashid%20Mega%20Mart%20Support%20Team%2C%0D%0A%0D%0AI%20need%20assistance%20with%20my%20order%20or%20account.%0D%0A%0D%0AMy%20Name%3A%20%0D%0ARegistered%20Mobile%20Number%3A%20%0D%0AOrder%20ID%20(if%20applicable)%3A%20%0D%0A%0D%0AMy%20Query%3A%0D%0APlease%20describe%20your%20issue%20here.%0D%0A%0D%0AKindly%20help%20me%20resolve%20this%20issue.%0D%0A%0D%0AThank%20you%2C%0D%0ARashid%20Mega%20Mart%20Customer" aria-label="Email Rashid Mega Mart support" className="flex min-h-[94px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#F3E2D2] bg-white/90 px-2 py-2 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]">
                    <Image src="/Email-3d.svg" alt="Email" width={32} height={32} className="size-8 object-contain"/>
                    <span className="text-[11px] font-extrabold text-[#C56A28]">Email Us</span>
                    <span className="text-[9px] font-medium leading-3 text-[#77736D]">Send us a message. We are always happy to listen.</span>
                  </a>
                </div>
              </section>

              <button type="button" disabled={busy} onClick={handleSignOut} className="group mt-2 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#D92D3A] px-4 py-3 text-white shadow-[0_9px_22px_rgba(217,45,58,.22)] transition hover:-translate-y-0.5 hover:bg-[#B91C2C] hover:shadow-[0_12px_28px_rgba(217,45,58,.28)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60">
                <LogOut size={18} strokeWidth={2.2}/>
                <strong className="text-sm font-extrabold">{busy ? "Signing out…" : "Logout"}</strong>
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[75vh] bg-[#FAF7EF] px-4 py-8 pb-32 sm:py-14">
      <div className="mx-auto max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]"><ArrowLeft size={15}/> Back to shopping</Link>
        <section className="mt-6 overflow-hidden rounded-[28px] border border-[#E8DFD1] bg-white shadow-[0_18px_60px_rgba(48,37,31,0.08)]">
          <div className="bg-[linear-gradient(135deg,#315F35,#168447)] px-6 py-7 text-white sm:px-8">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><LockKeyhole size={23}/></span>
            <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/70">Rashid Mega Mart</p>
            <h1 className="mt-1 text-2xl font-black">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
            <p className="mt-2 text-xs leading-5 text-white/80">Sign in to place orders and track every update securely.</p>
          </div>
          <div className="p-5 sm:p-8">
            <div className="grid grid-cols-2 rounded-xl bg-[#F5F2EA] p-1">
              <button type="button" onClick={() => {setMode("signin");setError("");setMessage("");}} className={"min-h-10 rounded-lg text-xs font-extrabold transition "+(mode==="signin"?"bg-white text-[#315F35] shadow-sm":"text-[#81796F]")}>Sign in</button>
              <button type="button" onClick={() => {setMode("signup");setError("");setMessage("");}} className={"min-h-10 rounded-lg text-xs font-extrabold transition "+(mode==="signup"?"bg-white text-[#315F35] shadow-sm":"text-[#81796F]")}>Create account</button>
            </div>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === "signup" && <label className="block text-xs font-bold text-[#30251F]">Full name
                <span className="relative mt-1.5 block"><UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9488]" size={17}/><input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" className="min-h-12 w-full rounded-xl border border-[#E8DFD1] bg-[#FFFEFB] pl-10 pr-3 text-sm outline-none focus:border-[#168447]"/></span>
              </label>}
              <label className="block text-xs font-bold text-[#30251F]">Email address
                <span className="relative mt-1.5 block"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9488]" size={17}/><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="min-h-12 w-full rounded-xl border border-[#E8DFD1] bg-[#FFFEFB] pl-10 pr-3 text-sm outline-none focus:border-[#168447]"/></span>
              </label>
              <label className="block text-xs font-bold text-[#30251F]">Password
                <span className="relative mt-1.5 block"><LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9488]" size={17}/><input required minLength={8} type={showPassword?"text":"password"} autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" className="min-h-12 w-full rounded-xl border border-[#E8DFD1] bg-[#FFFEFB] pl-10 pr-11 text-sm outline-none focus:border-[#168447]"/><button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#81796F]">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span>
              </label>
              {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700">{error}</p>}
              {message && <p role="status" className="rounded-xl bg-[#EAF3E6] px-3 py-2.5 text-xs leading-5 text-[#315F35]">{message}</p>}
              <button disabled={busy} className="min-h-12 w-full rounded-xl bg-[#168447] px-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#106B38] disabled:opacity-60">{busy?"Please wait…":mode==="signin"?"Sign in securely":"Create account"}</button>
            </form>
            <p className="mt-4 text-center text-[10px] leading-5 text-[#81796F]">Email + password only. No SMS or OTP verification is used for sign-in.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
