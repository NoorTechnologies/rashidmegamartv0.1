"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard, ShoppingBag, Package, Tags, LogOut, Plus, Search,
  Pencil, Trash2, X, Save, RefreshCw, ShieldCheck, Menu, Clock3,
  CheckCircle2, Truck, PackageCheck, MapPin, Phone, CreditCard,
  AlertCircle, ChevronRight, Eye, Boxes
} from "lucide-react";

type Tab = "overview" | "orders" | "kits" | "categories";
type OrderStatus = "pending_confirmation" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
type Item = { id?: number; item_name: string; quantity: string | null; unit_price: number | null; sort_order: number; kit_id?: string };
type Kit = {
  id: string; name: string; subtitle: string; category_id: string | null;
  image: string; price: number; old_price: number | null; discount: string | null;
  description: string; is_featured: boolean; is_available: boolean; items: Item[];
};
type OrderItem = { name: string; quantity: number; unit_price: number; line_total: number };
type Order = {
  id: string; customer_name: string; phone: string; delivery_address: Record<string, string>;
  subtotal: number; payment_preference: string; status: OrderStatus; created_at: string; items: OrderItem[];
};
type Category = { id: string; name: string; image: string; description: string; href: string; sort_order: number; is_active: boolean };

const STATUS: Record<OrderStatus, { label: string; short: string; className: string }> = {
  pending_confirmation: { label: "Waiting for confirmation", short: "Pending", className: "pending" },
  confirmed: { label: "Order confirmed", short: "Confirmed", className: "confirmed" },
  preparing: { label: "Preparing order", short: "Preparing", className: "preparing" },
  out_for_delivery: { label: "Out for delivery", short: "On the way", className: "shipping" },
  delivered: { label: "Delivered", short: "Delivered", className: "delivered" },
  cancelled: { label: "Cancelled", short: "Cancelled", className: "cancelled" },
};
const STATUS_FLOW: OrderStatus[] = ["pending_confirmation", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
const dateTime = (value: string) => new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
const blankCategory = (): Category => ({ id: "", name: "", image: "", description: "", href: "", sort_order: 0, is_active: true });
const blankKit = (): Kit => ({
  id: "", name: "", subtitle: "", category_id: null, image: "/hero.png",
  price: 0, old_price: null, discount: "", description: "",
  is_featured: false, is_available: true, items: [],
});

async function adminPost(payload: Record<string, unknown>) {
  const response = await fetch("/api/admin", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request could not be completed.");
  return result;
}

export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [kits, setKits] = useState<Kit[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [kitSearch, setKitSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState<"all" | OrderStatus>("all");
  const [edit, setEdit] = useState<Kit | null>(null);
  const [categoryEdit, setCategoryEdit] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyOrder, setBusyOrder] = useState("");
  const [busyCategory, setBusyCategory] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch("/api/admin", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to load store data.");
    setKits(result.kits || []);
    setOrders(result.orders || []);
    setCategories(result.categories || []);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const response = await fetch("/api/admin?check=1", { cache: "no-store" });
        if (!response.ok) {
          router.replace("/admin/login");
          return;
        }
        if (mounted) {
          setAuthorized(true);
          await load();
        }
      } catch (reason) {
        if (mounted) setError(reason instanceof Error ? reason.message : "Unable to connect to the store.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [load, router]);

  const pendingCount = orders.filter((order) => order.status === "pending_confirmation").length;
  const confirmedCount = orders.filter((order) => order.status === "confirmed" || order.status === "preparing" || order.status === "out_for_delivery").length;
  const deliveredCount = orders.filter((order) => order.status === "delivered").length;
  const activeKits = kits.filter((kit) => kit.is_available).length;
  const visibleKits = useMemo(
    () => kits.filter((kit) => (kit.name + " " + kit.id).toLowerCase().includes(kitSearch.trim().toLowerCase())),
    [kits, kitSearch]
  );
  const visibleOrders = useMemo(() => orders.filter((order) => {
    const query = orderSearch.trim().toLowerCase();
    const matchesQuery = !query || [
      order.customer_name, order.phone, order.id, order.status,
    ].join(" ").toLowerCase().includes(query);
    return matchesQuery && (orderFilter === "all" || order.status === orderFilter);
  }), [orders, orderSearch, orderFilter]);

  async function refresh() {
    setRefreshing(true);
    setError("");
    try { await load(); setNotice("Store data is up to date."); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Refresh failed."); }
    finally { setRefreshing(false); }
  }

  async function saveKit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!edit) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const id = edit.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
      const name = edit.name.trim();
      if (!id || !name) throw new Error("Kit ID and name are required.");
      const price = Number(edit.price);
      const oldPrice = edit.old_price === null || edit.old_price === undefined || String(edit.old_price) === "" ? null : Number(edit.old_price);
      if (!Number.isFinite(price) || price < 0) throw new Error("Enter a valid kit price.");
      if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0)) throw new Error("Enter a valid old price.");
      if (edit.items.filter((item) => item.item_name.trim()).length > 80) throw new Error("A kit can contain up to 80 items.");
      if (edit.items.some((item) => item.item_name.trim() && item.unit_price !== null && (!Number.isFinite(Number(item.unit_price)) || Number(item.unit_price) < 0))) throw new Error("Enter a valid price for every kit item.");
      await adminPost({
        action: "save-kit",
        kit: {
          ...edit, id, name, price, old_price: oldPrice,
          items: edit.items.filter((item) => item.item_name.trim()).map((item) => ({ ...item, item_name: item.item_name.trim(), unit_price: item.unit_price === null ? null : Number(item.unit_price) })),
          category_id: edit.category_id || null,
        },
      });
      setEdit(null);
      await load();
      setNotice("Kit saved successfully.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Kit could not be saved.");
    } finally { setSaving(false); }
  }

  async function deleteKit(kit: Kit) {
    if (!window.confirm("Delete " + kit.name + "? This also removes its kit item list.")) return;
    setError(""); setNotice("");
    try {
      await adminPost({ action: "delete-kit", id: kit.id });
      await load();
      setNotice(kit.name + " was deleted.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Kit could not be deleted."); }
  }

  async function updateOrder(order: Order, status: OrderStatus) {
    setBusyOrder(order.id); setError(""); setNotice("");
    try {
      await adminPost({ action: "update-order", id: order.id, status });
      await load();
      setNotice("Order #" + order.id.slice(0, 8).toUpperCase() + " updated.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Order status could not be updated."); }
    finally { setBusyOrder(""); }
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryEdit) return;
    setSavingCategory(true); setError(""); setNotice("");
    try {
      const id = categoryEdit.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
      const name = categoryEdit.name.trim();
      if (!id || !name) throw new Error("Category ID and name are required.");
      await adminPost({ action: "save-category", category: { ...categoryEdit, id, name, href: categoryEdit.href.trim() || "/shop?category=" + encodeURIComponent(id) } });
      setCategoryEdit(null);
      await load();
      setNotice(name + " category saved.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Category could not be saved.");
    } finally { setSavingCategory(false); }
  }

  async function toggleCategory(category: Category) {
    setBusyCategory(category.id); setError(""); setNotice("");
    try {
      await adminPost({ action: "update-category", id: category.id, is_active: !category.is_active });
      await load();
      setNotice(category.name + " is now " + (category.is_active ? "hidden." : "visible."));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Category could not be updated."); }
    finally { setBusyCategory(""); }
  }

  async function signOut() {
    try { await adminPost({ action: "logout" }); }
    finally { router.replace("/admin/login"); }
  }

  const nav: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: ShoppingBag, count: pendingCount },
    { id: "kits", label: "Grocery kits", icon: Package },
    { id: "categories", label: "Categories", icon: Tags },
  ];
  const titles: Record<Tab, { title: string; description: string }> = {
    overview: { title: "Store overview", description: "A clear view of your store activity and latest orders." },
    orders: { title: "Customer orders", description: "Review order details and keep customers updated." },
    kits: { title: "Grocery kits", description: "Create, update and manage the kits shown in your store." },
    categories: { title: "Categories", description: "Control which shopping categories are visible." },
  };

  if (loading) return <div className="admin-loading"><span className="admin-spinner" />Checking secure admin access…</div>;
  if (!authorized) return (
    <div className="admin-loading">
      <div className="admin-auth-error"><ShieldCheck size={28} /><h1>Admin access required</h1><p>{error || "This account is not authorized."}</p><button onClick={() => router.replace("/admin/login")}>Back to sign in</button></div>
    </div>
  );

  return (
    <div className="admin-root">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Image src="/images/logo.png" alt="Rashid Mega Mart" width={46} height={46} priority />
          <span><strong>Rashid Mega Mart</strong><small>STORE MANAGEMENT</small></span>
        </div>
        <div className="admin-workspace-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {nav.map((entry) => {
            const Icon = entry.icon;
            return <button type="button" key={entry.id} onClick={() => setTab(entry.id)} className={tab === entry.id ? "active" : ""}>
              <Icon size={18} /><span>{entry.label}</span>{entry.count ? <em>{entry.count}</em> : null}
            </button>;
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-secure-note"><ShieldCheck size={17} /><span><strong>Private workspace</strong><small>Only authorized admin access</small></span></div>
          <button type="button" className="admin-logout" onClick={signOut}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>

      {mobileMenu ? <button type="button" aria-label="Close navigation" className="admin-mobile-scrim" onClick={() => setMobileMenu(false)} /> : null}
      <div className={"admin-mobile-drawer" + (mobileMenu ? " open" : "")}>
        <div className="admin-brand"><Image src="/images/logo.png" alt="Rashid Mega Mart" width={42} height={42}/><span><strong>Rashid Mega Mart</strong><small>STORE MANAGEMENT</small></span><button type="button" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button></div>
        <nav className="admin-nav" aria-label="Mobile admin navigation">{nav.map((entry) => {
          const Icon = entry.icon;
          return <button type="button" key={entry.id} onClick={() => { setTab(entry.id); setMobileMenu(false); }} className={tab === entry.id ? "active" : ""}><Icon size={18}/><span>{entry.label}</span>{entry.count ? <em>{entry.count}</em> : null}</button>;
        })}</nav>
        <button type="button" className="admin-logout" onClick={signOut}><LogOut size={17}/> Sign out</button>
      </div>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button type="button" className="admin-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open navigation"><Menu size={20}/></button>
            <div><div className="admin-breadcrumb">RASHID MEGA MART <ChevronRight size={12}/> ADMIN</div><div className="admin-topbar-title">Store dashboard</div></div>
          </div>
          <div className="admin-top-actions">
            <span className="admin-user-pill"><span className="admin-avatar">R</span><span><strong>Store admin</strong><small>Owner access</small></span></span>
            <button type="button" className="admin-refresh" onClick={refresh} disabled={refreshing}><RefreshCw size={15} className={refreshing ? "spin" : ""}/><span>{refreshing ? "Refreshing" : "Refresh"}</span></button>
            <button type="button" className="admin-logout-mobile" onClick={signOut} aria-label="Sign out"><LogOut size={18}/></button>
          </div>
        </header>

        <div className="admin-content">
          <div className="admin-page-heading">
            <div><p className="admin-eyebrow">CONTROL CENTRE / {tab.toUpperCase()}</p><h1>{titles[tab].title}</h1><p>{titles[tab].description}</p></div>
            {tab === "kits" ? <button type="button" className="admin-primary-button" onClick={() => setEdit(blankKit())}><Plus size={17}/> Add new kit</button> : null}
          </div>

          {error ? <div className="admin-alert error" role="alert"><AlertCircle size={17}/><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error"><X size={15}/></button></div> : null}
          {notice ? <div className="admin-alert success" role="status"><CheckCircle2 size={17}/><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss message"><X size={15}/></button></div> : null}

          {tab === "overview" ? (
            <>
              <section className="admin-welcome-panel">
                <div><span className="admin-live-dot"/> LIVE STORE SUMMARY</div>
                <h2>Your store, at a glance.</h2>
                <p>Track incoming orders, manage grocery kits and keep your catalogue organized.</p>
              </section>
              <section className="admin-stat-grid">
                <StatCard label="Recent orders" value={orders.length} note="Latest 100 orders from the store" icon={ShoppingBag} tone="green"/>
                <StatCard label="Need confirmation" value={pendingCount} note="Waiting for your approval" icon={Clock3} tone="amber"/>
                <StatCard label="In progress" value={confirmedCount} note="Confirmed or being delivered" icon={Truck} tone="blue"/>
                <StatCard label="Active kits" value={activeKits + " / " + kits.length} note="Available on the storefront" icon={Boxes} tone="violet"/>
              </section>
              <div className="admin-section-heading"><div><h2>Latest orders</h2><p>The most recent customer activity</p></div><button type="button" className="admin-text-button" onClick={() => setTab("orders")}>View all orders <ChevronRight size={15}/></button></div>
              {orders.length ? <div className="admin-card admin-order-list">{orders.slice(0, 5).map((order) => <OrderCard key={order.id} order={order} onStatus={updateOrder} busy={busyOrder === order.id}/>)}</div> : <EmptyState icon={ShoppingBag} title="No orders yet" description="Customer orders will appear here as soon as someone checks out."/>}
              <div className="admin-bottom-grid">
                <section className="admin-card admin-quick-card"><div className="admin-card-heading"><div><h3>Catalogue health</h3><p>What customers can currently browse</p></div><Package size={18}/></div><div className="admin-progress-row"><span>Active grocery kits</span><strong>{activeKits} of {kits.length}</strong></div><div className="admin-progress"><span style={{width: kits.length ? (activeKits / kits.length * 100) + "%" : "0%"}}/></div><div className="admin-quick-foot"><span>{categories.filter((category) => category.is_active).length} active categories</span><button type="button" onClick={() => setTab("kits")}>Manage kits <ChevronRight size={14}/></button></div></section>
                <section className="admin-card admin-quick-card"><div className="admin-card-heading"><div><h3>Order fulfilment</h3><p>Delivery progress at a glance</p></div><PackageCheck size={18}/></div><div className="admin-fulfilment-number">{deliveredCount}<span> delivered</span></div><div className="admin-quick-foot"><span>{pendingCount} awaiting confirmation</span><button type="button" onClick={() => setTab("orders")}>Manage orders <ChevronRight size={14}/></button></div></section>
              </div>
            </>
          ) : null}

          {tab === "orders" ? (
            <section className="admin-card">
              <div className="admin-toolbar">
                <div className="admin-search"><Search size={17}/><input value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} placeholder="Search customer, phone or order ID…" aria-label="Search orders"/></div>
                <label className="admin-filter"><span>Status</span><select value={orderFilter} onChange={(event) => setOrderFilter(event.target.value as "all" | OrderStatus)}><option value="all">All orders</option>{STATUS_FLOW.map((status) => <option key={status} value={status}>{STATUS[status].label}</option>)}</select></label>
              </div>
              <div className="admin-result-line"><span>{visibleOrders.length} orders shown</span><span>Latest first · maximum 100 recent orders</span></div>
              {visibleOrders.length ? <div className="admin-order-list">{visibleOrders.map((order) => <OrderCard key={order.id} order={order} onStatus={updateOrder} busy={busyOrder === order.id}/>)}</div> : <EmptyState icon={Search} title="No matching orders" description="Try another customer name, mobile number or status filter."/>}
            </section>
          ) : null}

          {tab === "kits" ? (
            <section className="admin-card">
              <div className="admin-toolbar">
                <div className="admin-search"><Search size={17}/><input value={kitSearch} onChange={(event) => setKitSearch(event.target.value)} placeholder="Search kits by name or ID…" aria-label="Search kits"/></div>
                <div className="admin-result-line standalone">{visibleKits.length} of {kits.length} kits</div>
              </div>
              {visibleKits.length ? <div className="admin-kit-grid">{visibleKits.map((kit) => <article key={kit.id} className="admin-kit-card">
                <div className="admin-kit-image"><Image src={kit.image || "/hero.png"} alt={kit.name} fill sizes="(max-width: 700px) 45vw, 240px" className="object-contain"/></div>
                <div className="admin-kit-body"><div className="admin-kit-topline"><span className={"admin-status " + (kit.is_available ? "delivered" : "cancelled")}>{kit.is_available ? "Published" : "Hidden"}</span>{kit.is_featured ? <span className="admin-featured">FEATURED</span> : null}</div><h3>{kit.name}</h3><p className="admin-kit-subtitle">{kit.subtitle || kit.id}</p><div className="admin-kit-price">{money(kit.price)}{kit.old_price ? <del>{money(kit.old_price)}</del> : null}</div><div className="admin-kit-meta"><span>{kit.items.length} kit items</span><span>{kit.discount || "Standard price"}</span></div><div className="admin-kit-actions"><button type="button" onClick={() => setEdit({...kit, items: kit.items.map((item) => ({...item}))})}><Pencil size={14}/> Edit kit</button><button type="button" className="delete" onClick={() => deleteKit(kit)} aria-label={"Delete " + kit.name}><Trash2 size={15}/></button></div></div>
              </article>)}</div> : <EmptyState icon={Package} title="No kits found" description={kitSearch ? "Try a different search term." : "Create your first grocery kit to start building your catalogue."}/>}
            </section>
          ) : null}

          {tab === "categories" ? (
            <section className="admin-card">
              <div className="admin-categories-intro"><div><h2>Store categories</h2><p>Create, edit or hide a category. Existing products and kits remain linked by category ID.</p></div><div className="admin-category-tools"><span>{categories.filter((category) => category.is_active).length} active</span><button type="button" className="admin-primary-button" onClick={() => setCategoryEdit(blankCategory())}><Plus size={15}/> Add category</button></div></div>
              <div className="admin-category-list">{categories.map((category) => <article key={category.id} className="admin-category-row"><div className="admin-category-icon"><Tags size={18}/></div><div className="admin-category-name"><strong>{category.name}</strong><small>{category.id}</small></div><span className={"admin-status " + (category.is_active ? "delivered" : "cancelled")}>{category.is_active ? "Visible" : "Hidden"}</span><button type="button" className="admin-category-edit" onClick={() => setCategoryEdit({...category})} aria-label={"Edit " + category.name}><Pencil size={14}/></button><button type="button" className={"admin-toggle" + (category.is_active ? " on" : "")} onClick={() => toggleCategory(category)} disabled={busyCategory === category.id} aria-label={(category.is_active ? "Hide " : "Show ") + category.name}><span/></button></article>)}</div>
            </section>
          ) : null}

          <footer className="admin-footer"><span>Rashid Mega Mart · Store management</span><span><ShieldCheck size={13}/> Secure admin workspace</span></footer>
        </div>
      </main>

      {edit ? <KitEditor kit={edit} categories={categories} saving={saving} onChange={setEdit} onClose={() => setEdit(null)} onSubmit={saveKit} existing={kits.some((kit) => kit.id === edit.id)}/> : null}
      {categoryEdit ? <CategoryEditor category={categoryEdit} saving={savingCategory} onChange={setCategoryEdit} onClose={() => setCategoryEdit(null)} onSubmit={saveCategory} existing={categories.some((category) => category.id === categoryEdit.id)}/> : null}
    </div>
  );
}

function StatCard({label,value,note,icon:Icon,tone}:{label:string;value:string|number;note:string;icon:typeof ShoppingBag;tone:string}) {
  return <article className="admin-stat-card"><div className={"admin-stat-icon " + tone}><Icon size={19}/></div><div className="admin-stat-value">{value}</div><div className="admin-stat-label">{label}</div><div className="admin-stat-note">{note}</div></article>;
}

function OrderCard({order,onStatus,busy}:{order:Order;onStatus:(order:Order,status:OrderStatus)=>void;busy:boolean}) {
  const [expanded,setExpanded] = useState(false);
  const address = Object.values(order.delivery_address || {}).filter(Boolean).join(", ");
  const status = STATUS[order.status] || STATUS.pending_confirmation;
  return <article className="admin-order-card">
    <div className="admin-order-main">
      <div className="admin-order-customer"><div className="admin-customer-avatar">{order.customer_name.trim().charAt(0).toUpperCase() || "C"}</div><div><strong>{order.customer_name}</strong><small><span>#{order.id.slice(0,8).toUpperCase()}</span><i>·</i>{dateTime(order.created_at)}</small></div></div>
      <div className="admin-order-contact"><a href={"tel:" + order.phone}><Phone size={14}/>{order.phone}</a><span><CreditCard size={14}/>{order.payment_preference.toUpperCase()}</span></div>
      <div className="admin-order-total"><strong>{money(order.subtotal)}</strong><small>{order.items?.length || 0} items</small></div>
      <div className="admin-order-status-control"><span className={"admin-status " + status.className}>{status.short}</span><select aria-label={"Update order status for " + order.customer_name} value={order.status} disabled={busy} onChange={(event) => onStatus(order,event.target.value as OrderStatus)}>{STATUS_FLOW.map((value) => <option key={value} value={value}>{STATUS[value].label}</option>)}</select></div>
      <button type="button" className="admin-order-expand" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}><Eye size={15}/>{expanded ? "Hide details" : "Details"}</button>
    </div>
    {expanded ? <div className="admin-order-details">
      <div className="admin-detail-heading"><strong>Order items</strong><span>{order.items?.length || 0} line items</span></div>
      {(order.items || []).map((item,index) => <div className="admin-order-item" key={index}><span>{item.name} <b>× {item.quantity}</b><small>{money(item.unit_price)} each</small></span><strong>{money(item.line_total)}</strong></div>)}
      <div className="admin-order-detail-foot"><div><MapPin size={15}/><span><b>Delivery address</b><small>{address || "To be confirmed with the customer"}</small></span></div><div><CreditCard size={15}/><span><b>Payment preference</b><small>{order.payment_preference === "cod" ? "Cash on delivery" : order.payment_preference === "upi" ? "UPI on delivery" : "Discuss with store"}</small></span></div><div><Phone size={15}/><span><b>Customer contact</b><small>{order.phone}</small></span></div></div>
    </div> : null}
  </article>;
}

function EmptyState({icon:Icon,title,description}:{icon:typeof ShoppingBag;title:string;description:string}) {
  return <div className="admin-empty"><span><Icon size={24}/></span><h3>{title}</h3><p>{description}</p></div>;
}

function KitEditor({kit,categories,saving,onChange,onClose,onSubmit,existing}:{kit:Kit;categories:Category[];saving:boolean;onChange:(kit:Kit)=>void;onClose:()=>void;onSubmit:(event:FormEvent<HTMLFormElement>)=>void;existing:boolean}) {
  const patch = (values:Partial<Kit>) => onChange({...kit,...values});
  const validItems = kit.items.filter((item) => item.item_name.trim());
  const pricedItems = validItems.filter((item) => item.unit_price !== null && Number.isFinite(Number(item.unit_price)));
  const itemsValue = pricedItems.reduce((sum,item) => sum + Number(item.unit_price || 0),0);
  const allItemsPriced = validItems.length > 0 && pricedItems.length === validItems.length;
  const savings = allItemsPriced ? itemsValue - Number(kit.price || 0) : null;

  return <div className="admin-modal-backdrop" onMouseDown={(event) => {if(event.target === event.currentTarget && !saving) onClose();}}>
    <form className="admin-kit-modal" onSubmit={onSubmit}>
      <header className="admin-editor-header">
        <div><span>CATALOGUE MANAGEMENT / GROCERY KITS</span><h2>{existing ? "Edit grocery kit" : "Create a grocery kit"}</h2><p>Kit details, item quantities and prices — all in one place.</p></div>
        <button type="button" onClick={onClose} disabled={saving} aria-label="Close editor"><X size={19}/></button>
      </header>

      <section className="admin-editor-section">
        <div className="admin-editor-section-title"><span>01</span><div><strong>Kit information</strong><small>Customer ko storefront par ye details dikhengi.</small></div></div>
        <div className="admin-form-grid">
          <label>Kit ID<input required disabled={existing} maxLength={80} value={kit.id} onChange={(event) => patch({id:event.target.value})} placeholder="family-grocery-kit"/></label>
          <label>Kit name<input required maxLength={100} value={kit.name} onChange={(event) => patch({name:event.target.value})} placeholder="Family Grocery Kit"/></label>
          <label>Subtitle<input maxLength={140} value={kit.subtitle} onChange={(event) => patch({subtitle:event.target.value})} placeholder="Monthly household essentials"/></label>
          <label>Category<select value={kit.category_id || ""} onChange={(event) => patch({category_id:event.target.value || null})}><option value="">No category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
          <label>Kit selling price (₹)<input required type="number" min="0" step="0.01" value={kit.price} onChange={(event) => patch({price:Number(event.target.value)})}/><small className="admin-field-hint">Customer se kit ka final base price.</small></label>
          <label>Original / MRP (₹)<input type="number" min="0" step="0.01" value={kit.old_price ?? ""} onChange={(event) => patch({old_price:event.target.value === "" ? null : Number(event.target.value)})} placeholder="Optional"/></label>
          <label>Offer label<input maxLength={40} value={kit.discount || ""} onChange={(event) => patch({discount:event.target.value})} placeholder="₹100 OFF / 10% OFF"/></label>
          <label>Kit image path<input maxLength={500} value={kit.image} onChange={(event) => patch({image:event.target.value})} placeholder="/images/kits/family.webp"/></label>
        </div>
        <label className="admin-form-full">Kit description<textarea rows={3} maxLength={500} value={kit.description} onChange={(event) => patch({description:event.target.value})} placeholder="Kit mein kya hai aur ye kis customer ke liye useful hai…"/></label>
      </section>

      <section className="admin-kit-items-editor admin-editor-section">
        <div className="admin-kit-items-heading">
          <div><div className="admin-editor-section-title compact"><span>02</span><div><strong>Kit ke andar ke products</strong><small>Har row mein item name, included quantity aur us item ki price bharein.</small></div></div></div>
          <button type="button" onClick={() => patch({items:[...kit.items,{item_name:"",quantity:"",unit_price:null,sort_order:kit.items.length+1}]})}><Plus size={14}/> Add item</button>
        </div>

        <div className="admin-item-columns"><span>ITEM NAME</span><span>QUANTITY</span><span>ITEM PRICE (₹)</span><span/></div>
        {kit.items.length ? kit.items.map((item,index) => <div className="admin-kit-item-input" key={item.id ?? index}>
          <span className="admin-item-index">{String(index+1).padStart(2,"0")}</span>
          <input aria-label={"Item name " + (index+1)} required value={item.item_name} maxLength={120} onChange={(event) => patch({items:kit.items.map((current,currentIndex) => currentIndex === index ? {...current,item_name:event.target.value} : current)})} placeholder="e.g. Aashirvaad Atta"/>
          <input aria-label={"Quantity for item " + (index+1)} required value={item.quantity || ""} maxLength={60} onChange={(event) => patch({items:kit.items.map((current,currentIndex) => currentIndex === index ? {...current,quantity:event.target.value} : current)})} placeholder="e.g. 5 kg"/>
          <input aria-label={"Price for item " + (index+1)} type="number" min="0" step="0.01" value={item.unit_price ?? ""} onChange={(event) => patch({items:kit.items.map((current,currentIndex) => currentIndex === index ? {...current,unit_price:event.target.value === "" ? null : Number(event.target.value)} : current)})} placeholder="0.00"/>
          <button type="button" aria-label={"Remove item " + (index+1)} onClick={() => patch({items:kit.items.filter((_,currentIndex) => currentIndex !== index)})}><Trash2 size={15}/></button>
        </div>) : <div className="admin-no-kit-items"><Package size={19}/><span>No items added. Add the products included in this kit.</span></div>}

        <div className="admin-items-value-summary">
          <div><span>Items with price</span><strong>{pricedItems.length} / {validItems.length}</strong></div>
          <div><span>Entered items value</span><strong>{money(itemsValue)}</strong></div>
          <div><span>Customer kit price</span><strong>{money(Number(kit.price || 0))}</strong></div>
          <div className="difference"><span>{allItemsPriced && savings !== null && savings >= 0 ? "Customer saving (vs item total)" : "Difference / saving"}</span><strong>{allItemsPriced && savings !== null ? (savings >= 0 ? money(savings) : "Kit price is " + money(Math.abs(savings)) + " higher") : "Add all item prices"}</strong></div>
        </div>
        <p className="admin-editor-note">Item price is the value of that included pack/line, while Kit selling price is the actual kit price charged to the customer. Item prices are optional for existing records.</p>
      </section>

      <section className="admin-editor-section admin-editor-publication">
        <div className="admin-editor-section-title"><span>03</span><div><strong>Storefront visibility</strong><small>Control where this kit appears on the customer website.</small></div></div>
        <div className="admin-form-options">
          <label><input type="checkbox" checked={kit.is_available} onChange={(event) => patch({is_available:event.target.checked})}/> <span><b>Publish kit</b><small>Visible on the Kits page and available to add to cart.</small></span></label>
          <label><input type="checkbox" checked={kit.is_featured} onChange={(event) => patch({is_featured:event.target.checked})}/> <span><b>Feature on home</b><small>Show this kit in the homepage featured section.</small></span></label>
        </div>
      </section>

      <footer className="admin-editor-footer"><div><strong>{validItems.length} items</strong><small> · {money(Number(kit.price || 0))} kit price</small></div><div><button type="button" className="admin-secondary-button" onClick={onClose} disabled={saving}>Cancel</button><button type="submit" className="admin-primary-button" disabled={saving}><Save size={16}/>{saving ? "Saving…" : "Save kit changes"}</button></div></footer>
    </form>
  </div>;
}

function CategoryEditor({category,saving,onChange,onClose,onSubmit,existing}:{category:Category;saving:boolean;onChange:(category:Category)=>void;onClose:()=>void;onSubmit:(event:FormEvent<HTMLFormElement>)=>void;existing:boolean}) {
  const patch = (values:Partial<Category>) => onChange({...category,...values});
  return <div className="admin-modal-backdrop" onMouseDown={(event) => {if(event.target === event.currentTarget) onClose();}}>
    <form className="admin-kit-modal admin-category-modal" onSubmit={onSubmit}>
      <header><div><span>CATEGORY MANAGEMENT</span><h2>{existing ? "Edit category" : "Create a category"}</h2><p>Update what customers can discover in the store.</p></div><button type="button" onClick={onClose} aria-label="Close editor"><X size={19}/></button></header>
      <div className="admin-form-grid">
        <label>Category ID<input required disabled={existing} maxLength={80} value={category.id} onChange={(event) => patch({id:event.target.value})} placeholder="rice-grains"/></label>
        <label>Category name<input required maxLength={80} value={category.name} onChange={(event) => patch({name:event.target.value})} placeholder="Rice & Grains"/></label>
        <label>Image path<input maxLength={500} value={category.image} onChange={(event) => patch({image:event.target.value})} placeholder="/categories/rice.webp"/></label>
        <label>Sort order<input type="number" min="0" step="1" value={category.sort_order} onChange={(event) => patch({sort_order:Number(event.target.value)})}/></label>
        <label className="admin-category-full">Store link<input maxLength={300} value={category.href} onChange={(event) => patch({href:event.target.value})} placeholder={"/shop?category=" + (category.id || "category-id")}/></label>
      </div>
      <label className="admin-form-full">Description<textarea rows={3} maxLength={240} value={category.description} onChange={(event) => patch({description:event.target.value})} placeholder="Short category description"/></label>
      <div className="admin-form-options"><label><input type="checkbox" checked={category.is_active} onChange={(event) => patch({is_active:event.target.checked})}/> Visible in store</label></div>
      <footer><button type="button" className="admin-secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="admin-primary-button" disabled={saving}><Save size={16}/>{saving ? "Saving…" : "Save category"}</button></footer>
    </form>
  </div>;
}
