import type { GroceryKit } from "@/data/kits";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";

type DatabaseKit = {
  id: string;
  name: string;
  subtitle: string | null;
  category_id: string | null;
  image: string | null;
  price: number | string;
  old_price: number | string | null;
  discount: string | null;
  description: string | null;
  is_featured: boolean;
  is_available: boolean;
};
type DatabaseKitItem = {
  kit_id: string;
  item_name: string;
  quantity: string | null;
  unit_price: number | string | null;
  sort_order: number;
};
type DatabaseCategory = {
  id: string;
  name: string;
  image: string;
  description: string;
  href: string;
  sort_order: number;
};

type DatabaseProduct = {
  id: string;
  name: string;
  brand: string;
  category_id: string | null;
  pack_size: string;
  price: number | string;
  old_price: number | string | null;
  image: string | null;
  description: string | null;
  is_featured: boolean;
  is_best_seller: boolean;
  is_available: boolean;
  stock: number | null;
};

export type StoreProduct = {
  id: string;
  name: string;
  brand: string;
  category_id: string | null;
  category_name: string;
  pack_size: string;
  price: number;
  old_price: number | null;
  image: string;
  description: string;
  is_featured: boolean;
  is_best_seller: boolean;
  is_available: boolean;
  stock: number | null;
};

export type StoreCategory = DatabaseCategory;

async function readTable<T>(path: string): Promise<T[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Store catalogue is not configured. Check the Supabase environment variables.");
  }

  const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
    method: "GET",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: "Bearer " + SUPABASE_KEY,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(
      payload?.message || payload?.details || "Store catalogue request failed (" + response.status + ")."
    );
  }

  return response.json() as Promise<T[]>;
}

async function getStoreKitData(): Promise<{ kits: GroceryKit[]; categories: StoreCategory[] }> {
  const [databaseKits, databaseItems, categories] = await Promise.all([
    readTable<DatabaseKit>(
      "kits?select=id,name,subtitle,category_id,image,price,old_price,discount,description,is_featured,is_available&is_available=eq.true&order=created_at.asc"
    ),
    readTable<DatabaseKitItem>(
      "kit_items?select=kit_id,item_name,quantity,unit_price,sort_order&order=sort_order.asc"
    ),
    readTable<DatabaseCategory>(
      "categories?select=id,name,image,description,href,sort_order&is_active=eq.true&order=sort_order.asc"
    ),
  ]);

  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const itemsByKit = new Map<string, DatabaseKitItem[]>();

  for (const item of databaseItems) {
    const current = itemsByKit.get(item.kit_id) ?? [];
    current.push(item);
    itemsByKit.set(item.kit_id, current);
  }

  const kits: GroceryKit[] = databaseKits.map((kit) => ({
    id: kit.id,
    name: kit.name,
    subtitle: kit.subtitle || "",
    category: (kit.category_id && categoryNames.get(kit.category_id)) || "Grocery Kits",
    image: kit.image || "/hero.png",
    price: Number(kit.price),
    ...(kit.old_price !== null ? { oldPrice: Number(kit.old_price) } : {}),
    ...(kit.discount ? { discount: kit.discount } : {}),
    items: (itemsByKit.get(kit.id) ?? []).map((item) =>
      item.quantity ? item.item_name + " - " + item.quantity : item.item_name
    ),
    itemDetails: (itemsByKit.get(kit.id) ?? []).map((item) => ({
      name: item.item_name,
      quantity: item.quantity,
      unitPrice: item.unit_price === null ? null : Number(item.unit_price),
    })),
    description: kit.description || "",
    isFeatured: Boolean(kit.is_featured),
    isAvailable: Boolean(kit.is_available),
  }));

  return { kits, categories };
}

export async function getStoreCatalog(): Promise<{ kits: GroceryKit[]; categories: StoreCategory[]; products: StoreProduct[] }> {
  const [storeData, databaseProducts] = await Promise.all([
    getStoreKitData(),
    readTable<DatabaseProduct>(
      "products?select=id,name,brand,category_id,pack_size,price,old_price,image,description,is_featured,is_best_seller,is_available,stock&is_available=eq.true&order=created_at.asc"
    ),
  ]);

  const categoryNames = new Map(storeData.categories.map((category) => [category.id, category.name]));
  const categoryImages = new Map(storeData.categories.map((category) => [category.id, category.image]));

  const products: StoreProduct[] = databaseProducts
    .filter((product) => !product.category_id || categoryNames.has(product.category_id))
    .map((product) => ({
      id: product.id,
      name: product.name,
      brand: product.brand || "",
      category_id: product.category_id,
      category_name: (product.category_id && categoryNames.get(product.category_id)) || "Other essentials",
      pack_size: product.pack_size || "",
      price: Number(product.price),
      old_price: product.old_price === null ? null : Number(product.old_price),
      image: product.image || (product.category_id && categoryImages.get(product.category_id)) || "/hero.png",
      description: product.description || "",
      is_featured: Boolean(product.is_featured),
      is_best_seller: Boolean(product.is_best_seller),
      is_available: Boolean(product.is_available),
      stock: product.stock,
    }));

  return { ...storeData, products };
}

export async function getStoreKits(): Promise<GroceryKit[]> {
  return (await getStoreKitData()).kits;
}

export async function getStoreKitById(id: string): Promise<GroceryKit | undefined> {
  const kits = await getStoreKits();
  return kits.find((kit) => kit.id === id);
}
