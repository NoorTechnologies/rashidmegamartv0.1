"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, SlidersHorizontal, ShoppingBag, RotateCcw, Package } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import type { StoreCategory, StoreProduct } from "@/lib/catalog";

type SortMode = "featured" | "price-low" | "price-high" | "name";

export default function ShopPage() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sort, setSort] = useState<SortMode>("featured");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/catalog", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Products could not be loaded.");
        if (active) {
          setProducts(Array.isArray(payload.products) ? payload.products : []);
          setCategories(Array.isArray(payload.categories) ? payload.categories : []);
        }
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Products could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const text = [product.name, product.brand, product.pack_size, product.description, product.category_name].join(" ").toLowerCase();
      return (!query || text.includes(query)) && (categoryId === "all" || product.category_id === categoryId);
    }).sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      return Number(b.is_best_seller || b.is_featured) - Number(a.is_best_seller || a.is_featured) || a.name.localeCompare(b.name);
    });
  }, [products, search, categoryId, sort]);

  function clearFilters() {
    setSearch("");
    setCategoryId("all");
    setSort("featured");
  }

  return (
    <main className="min-h-screen bg-[#FAF7EF] px-3 pb-32 pt-5 sm:px-6 sm:pt-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/" className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#667365] hover:text-[#176B45]"><ArrowLeft size={13}/> Back home</Link>
            <p className="mt-4 text-[9px] font-black uppercase tracking-[.2em] text-[#806000]">Rashid Mega Mart</p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-[#202124] sm:text-3xl">Shop groceries</h1>
            <p className="mt-1 text-xs text-[#777064]">Everyday essentials for your home.</p>
          </div>
          <Link href="/cart" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#DCE6DC] bg-white px-3 text-[10px] font-extrabold text-[#176B45]"><ShoppingBag size={15}/> View cart</Link>
        </div>

        <div className="mb-4 flex min-h-12 items-center gap-3 rounded-2xl border border-[#E8DFD1] bg-white px-4 shadow-sm focus-within:border-[#9DBAA1]">
          <Search size={18} className="shrink-0 text-[#718275]"/>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search rice, atta, oil, brand…" aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-xs text-[#202124] outline-none placeholder:text-[#A09A90] sm:text-sm"/>
          {search ? <button type="button" onClick={() => setSearch("")} className="text-[10px] font-bold text-[#176B45]">Clear</button> : null}
        </div>

        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between gap-2"><p className="text-[9px] font-black uppercase tracking-[.15em] text-[#837A6E]">Browse categories</p><span className="text-[9px] text-[#968D81]">{categories.length} categories</span></div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button type="button" onClick={() => setCategoryId("all")} aria-pressed={categoryId === "all"} className={"min-h-9 shrink-0 rounded-full border px-4 text-[10px] font-extrabold "+(categoryId === "all" ? "border-[#176B45] bg-[#176B45] text-white" : "border-[#E8DFD1] bg-white text-[#625F56]")}>All products</button>
            {categories.map((category) => <button key={category.id} type="button" onClick={() => setCategoryId(categoryId === category.id ? "all" : category.id)} aria-pressed={categoryId === category.id} className={"min-h-9 shrink-0 rounded-full border px-4 text-[10px] font-extrabold "+(categoryId === category.id ? "border-[#176B45] bg-[#176B45] text-white" : "border-[#E8DFD1] bg-white text-[#625F56]")}>{category.name}</button>)}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-y border-[#E8DFD1] py-3">
          <div><p className="text-xs font-extrabold text-[#30251F]">{loading ? "Loading products…" : error ? "Catalogue unavailable" : filteredProducts.length + " products"}</p><p className="mt-0.5 text-[9px] text-[#8A8175]">Prices shown are current store catalogue prices.</p></div>
          <label className="flex min-h-9 items-center gap-2 rounded-lg border border-[#E8DFD1] bg-white px-2.5 text-[10px] font-bold text-[#696258]"><SlidersHorizontal size={13}/><span>Sort</span><select value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="max-w-[125px] bg-transparent outline-none"><option value="featured">Featured</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="name">Name: A to Z</option></select></label>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({length:8},(_,i)=><div key={i} className="h-72 animate-pulse rounded-2xl border border-[#E8DFD1] bg-white"/>)}</div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-100 bg-white px-5 py-10 text-center"><Package size={28} className="mx-auto text-[#9B3B42]"/><h2 className="mt-3 text-sm font-extrabold text-[#30251F]">Products are temporarily unavailable</h2><p className="mt-2 text-xs text-[#827B71]">{error}</p><button type="button" onClick={() => window.location.reload()} className="mt-4 min-h-10 rounded-xl bg-[#176B45] px-5 text-xs font-bold text-white">Try again</button></div>
        ) : filteredProducts.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{filteredProducts.map((product) => <ProductCard key={product.id} product={product}/>)}</div>
        ) : (
          <div className="rounded-2xl border border-[#E8DFD1] bg-white px-5 py-12 text-center"><Package size={28} className="mx-auto text-[#8A9B8D]"/><h2 className="mt-3 text-sm font-extrabold text-[#30251F]">No matching products</h2><p className="mt-1 text-xs text-[#827B71]">Try another search or category.</p><button type="button" onClick={clearFilters} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#DCE6DC] px-4 text-xs font-bold text-[#176B45]"><RotateCcw size={13}/> Reset filters</button></div>
        )}
      </div>
    </main>
  );
}
