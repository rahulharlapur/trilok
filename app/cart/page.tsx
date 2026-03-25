'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/Button';

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    image: string;
    price: number;
    unit: string;
    isActive: boolean;
  };
};

type CartResponse = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
};

type Address = {
  id: string;
  label: string | null;
  fullName: string;
  street: string;
  suburb: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
};

export default function CartPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [updatingProductId, setUpdatingProductId] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [addressAuthRequired, setAddressAuthRequired] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartResponse>({ items: [], totalItems: 0, totalPrice: 0 });

  const syncNavbarCart = useCallback((payload: { totalItems: number; totalPrice: number }) => {
    window.dispatchEvent(
      new CustomEvent('cart-updated', {
        detail: payload,
      }),
    );
  }, []);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/cart', { cache: 'no-store' });
      const data: CartResponse = await response.json();
      setCart(data);
      syncNavbarCart({
        totalItems: data.totalItems ?? 0,
        totalPrice: data.totalPrice ?? 0,
      });
    } finally {
      setLoading(false);
    }
  }, [syncNavbarCart]);

  useEffect(() => {
    void fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    const fetchAddresses = async () => {
      setLoadingAddresses(true);
      try {
        const response = await fetch('/api/addresses', { cache: 'no-store' });

        if (response.status === 401) {
          setAddressAuthRequired(true);
          setAddresses([]);
          setSelectedAddressId('');
          return;
        }

        if (!response.ok) {
          setAddresses([]);
          setSelectedAddressId('');
          return;
        }

        const data = await response.json();
        const list: Address[] = Array.isArray(data.addresses) ? data.addresses : [];
        setAddresses(list);

        const defaultAddress = list.find((address) => address.isDefault) ?? list[0];
        setSelectedAddressId(defaultAddress?.id ?? '');
      } finally {
        setLoadingAddresses(false);
      }
    };

    void fetchAddresses();
  }, []);

  async function updateQuantity(productId: string, quantity: number) {
    if (quantity < 1) return;
    setUpdatingProductId(productId);
    try {
      const response = await fetch('/api/cart/items', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      });

      if (!response.ok) {
        return;
      }

      await fetchCart();
    } finally {
      setUpdatingProductId(null);
    }
  }

  async function removeItem(productId: string) {
    setUpdatingProductId(productId);
    try {
      const response = await fetch('/api/cart/items', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        return;
      }

      await fetchCart();
    } finally {
      setUpdatingProductId(null);
    }
  }

  async function placeOrder() {
    if (placingOrder) return;

    setOrderError(null);
    setPlacingOrder(true);

    try {
      if (!addressAuthRequired) {
        if (addresses.length === 0) {
          router.push('/account/addresses?next=/cart');
          return;
        }

        if (!selectedAddressId) {
          setOrderError('Please select a delivery address before placing your order.');
          return;
        }
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addressId: selectedAddressId || undefined }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login?next=/cart');
          return;
        }

        setOrderError(typeof data?.error === 'string' ? data.error : 'Failed to place order');
        return;
      }

      router.push('/account/orders');
      return;
    } finally {
      setPlacingOrder(false);
    }
  }

  const subtotal = useMemo(() => cart.totalPrice, [cart.totalPrice]);
  const deliveryFee = useMemo(() => (subtotal > 120 ? 0 : 7.99), [subtotal]);
  const grandTotal = subtotal + deliveryFee;

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="h-8 w-40 bg-gray-200 rounded animate-pulse mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-100 border border-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </main>
    );
  }

  if (cart.items.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-8 h-8 text-gray-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
        <p className="text-gray-500 mb-6">Add some products to continue shopping.</p>
        <Link
          href="/products"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-[#006400] text-white font-medium rounded-lg hover:bg-[#004d00] transition-colors"
        >
          Browse products
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart ({cart.totalItems})</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="space-y-3">
          {cart.items.map((item) => {
            const isUpdating = updatingProductId === item.product.id;

            return (
              <article
                key={item.id}
                className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row gap-4"
              >
                <div className="relative w-24 h-24 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    fill
                    className="object-contain p-2"
                    unoptimized
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-gray-800 leading-tight">{item.product.name}</h2>
                  <p className="text-xs text-gray-400 mt-1">{item.product.unit}</p>
                  <p className="text-sm font-bold text-gray-900 mt-2">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3">
                  <div className="inline-flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      disabled={isUpdating || item.quantity <= 1}
                      className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-9 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={isUpdating}
                      className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.product.id)}
                    disabled={isUpdating}
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="bg-white border border-gray-200 rounded-xl p-5 sticky top-24">
          <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}</span>
            </div>
            <div className="pt-2 border-t border-gray-100 flex justify-between font-semibold text-gray-900">
              <span>Total</span>
              <span>${grandTotal.toFixed(2)}</span>
            </div>
          </div>

            <div className="mt-4 rounded-lg border border-gray-200 p-3">
              <p className="text-sm font-medium text-gray-800 mb-2">Delivery address</p>
              {loadingAddresses ? (
                <div className="h-10 rounded-md bg-gray-100 animate-pulse" />
              ) : addresses.length === 0 ? (
                <div className="space-y-2">
                  <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                    Add a delivery address to place your order.
                  </p>
                  <Link href="/account/addresses" className="text-sm text-[#006400] hover:underline">
                    Add delivery address
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  <select
                    value={selectedAddressId}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                    className="w-full h-10 px-3 border border-gray-200 rounded-md text-sm text-gray-800 bg-white"
                  >
                    <option value="">Select delivery address</option>
                    {addresses.map((address) => (
                      <option key={address.id} value={address.id}>
                        {(address.label ? `${address.label} - ` : '') + `${address.street}, ${address.suburb}, ${address.city} ${address.postalCode}`}
                      </option>
                    ))}
                  </select>
                  <Link href="/account/addresses" className="text-sm text-[#006400] hover:underline">
                    Manage addresses
                  </Link>
                </div>
              )}
            </div>

          <Button className="w-full mt-5" size="lg" onClick={placeOrder} disabled={placingOrder}>
            {placingOrder ? 'Placing order...' : 'Place order'}
          </Button>

          {orderError ? <p className="mt-3 text-sm text-red-600">{orderError}</p> : null}

          <Link
            href="/products"
            className="block text-center mt-3 text-sm text-[#006400] hover:underline"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}
