"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Package, Plus, ShoppingCart } from "lucide-react";
import type { StoreProduct } from "@/lib/catalog";
import { useCart } from "@/context/CartContext";

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export default function ProductCard({ product }: { product: StoreProduct }) {
  const { addToCart, items } = useCart();
  const [imageError, setImageError] = useState(false);
  const inCart = items.some((item) => item.catalogProductId === product.id);

  function addProduct() {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: imageError ? "/hero.png" : product.image,
      brand: product.brand || "Rashid Mega Mart",
      packSize: product.pack_size || "Grocery item",
      catalogProductId: product.id,
    });
  }

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white shadow-[0_3px_14px_rgba(74,34,22,.045)] transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-[#F8F7F2]">
        {!imageError ? (
          <Image
            src={product.image || "/hero.png"}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 240px"
            onError={() => setImageError(true)}
            className="object-contain p-4"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#8BA08E]"><Package size={38}/></div>
        )}
        {product.is_best_seller ? <span className="absolute left-2 top-2 rounded-full bg-[#F5E9C9] px-2.5 py-1 text-[8px] font-black uppercase tracking-wide text-[#79602B]">Best seller</span> : null}
        {product.stock !== null && product.stock <= 0 ? <span className="absolute inset-0 grid place-items-center bg-white/75 text-xs font-extrabold text-[#9B3B42]">Out of stock</span> : null}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="truncate text-[9px] font-bold uppercase tracking-wide text-[#8A8175]">{product.brand || product.category_name}</p>
        <h2 className="mt-1 line-clamp-2 min-h-9 text-[12px] font-extrabold leading-[18px] text-[#202124] sm:text-sm">{product.name}</h2>
        <p className="mt-1 truncate text-[10px] text-[#81796F]">{product.pack_size || product.category_name}</p>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-lg font-black text-[#176B45]">{money(product.price)}</span>
          {product.old_price && product.old_price > product.price ? <del className="text-[10px] font-semibold text-[#968D81]">{money(product.old_price)}</del> : null}
        </div>
        {product.description ? <p className="mt-1 line-clamp-2 text-[9px] leading-4 text-[#827B71]">{product.description}</p> : null}
        <div className="mt-auto pt-3">
          {inCart ? (
            <Link href="/cart" className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#CFE2D2] bg-[#F1F7F1] px-2 text-[10px] font-extrabold text-[#286C43]">
              <Check size={14}/> Added · View cart
            </Link>
          ) : (
            <button type="button" onClick={addProduct} disabled={product.stock !== null && product.stock <= 0} className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#176B45] px-2 text-[10px] font-extrabold text-white transition hover:bg-[#115437] active:scale-[.99] disabled:cursor-not-allowed disabled:bg-[#AAB6AC]">
              <Plus size={14}/><ShoppingCart size={14}/> Add to cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
