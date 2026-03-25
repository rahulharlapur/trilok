"use client";

import Image from 'next/image';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';

type ProductCardProps = {
  id: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  image: string;
  unit: string;
  isOnSale?: boolean;
  discount?: string | null;
  badgeText?: string | null;
  badgeType?: string | null;
  category: { name: string; slug: string };
};

const FALLBACK_PRODUCT_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#f3f4f6"/><g fill="#9ca3af"><circle cx="240" cy="235" r="55"/><path d="M120 430c35-72 93-112 170-112s135 40 190 112v50H120z"/></g><text x="300" y="535" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#6b7280">Image unavailable</text></svg>'
)}`;

const BADGE_VARIANT: Record<string, 'primary' | 'secondary' | 'accent' | 'success' | 'outline'> = {
  specials: 'accent',
  new: 'success',
  sale: 'accent',
  'everyday-market': 'secondary',
  'half-price': 'primary',
};

export default function ProductCard({
  id, name, price, originalPrice, image, unit, isOnSale, discount, badgeText, badgeType,
}: ProductCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [imageError, setImageError] = useState(false);

  async function handleAddToCart() {
    if (isAdding) return;

    setIsAdding(true);

    try {
      const response = await fetch('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });

      const data = await response.json();
      if (!response.ok) {
        return;
      }

      setAdded(true);
      window.dispatchEvent(
        new CustomEvent('cart-updated', {
          detail: {
            totalItems: data.totalItems,
            totalPrice: data.totalPrice,
          },
        }),
      );

      window.setTimeout(() => setAdded(false), 1200);
    } finally {
      setIsAdding(false);
    }
  }

  const discountPct =
    isOnSale && originalPrice && originalPrice > price
      ? Math.round((1 - price / originalPrice) * 100)
      : null;

  const imageSrc = !image || imageError ? FALLBACK_PRODUCT_IMAGE : image;

  return (
    <div className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
      {/* Image */}
      <div className="relative w-full aspect-square bg-gray-50">
        <Image
          src={imageSrc}
          alt={name}
          fill
          className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          onError={() => setImageError(true)}
          unoptimized
        />
        {badgeText && (
          <div className="absolute top-2 left-2">
            <Badge variant={BADGE_VARIANT[badgeType ?? ''] ?? 'primary'}>{badgeText}</Badge>
          </div>
        )}
        {discountPct && !badgeText && (
          <div className="absolute top-2 left-2">
            <Badge variant="accent">{discountPct}% OFF</Badge>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-3 gap-1">
        <p className="text-sm font-medium text-gray-800 leading-snug line-clamp-2">{name}</p>
        <p className="text-xs text-gray-400">{unit}</p>

        <div className="flex items-end gap-2 mt-auto pt-2">
          <span className="text-lg font-bold text-gray-900">${price.toFixed(2)}</span>
          {originalPrice && originalPrice > price && (
            <span className="text-sm text-gray-400 line-through">${Number(originalPrice).toFixed(2)}</span>
          )}
        </div>
        <div className="min-h-[20px]">
          {discount ? <span className="text-xs text-[#ff6b00] font-semibold">{discount}</span> : null}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={isAdding}
          className="mt-2 w-full py-1.5 rounded-lg bg-[#006400] text-white text-sm font-medium hover:bg-[#004d00] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isAdding ? 'Adding...' : added ? 'Added' : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}
