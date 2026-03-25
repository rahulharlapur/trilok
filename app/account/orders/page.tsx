'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

type OrderItem = {
  id: string;
  productName: string;
  quantity: number;
  price: number;
};

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';
  total: number;
  createdAt: string;
  items: OrderItem[];
};

export default function AccountOrdersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login?next=/account/orders');
      return;
    }

    const loadOrders = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/orders', { cache: 'no-store' });
        if (!response.ok) {
          setOrders([]);
          return;
        }

        const data = await response.json();
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      } finally {
        setIsLoading(false);
      }
    };

    void loadOrders();
  }, [loading, user, router]);

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <Link href="/products" className="text-sm text-[#006400] hover:underline">
          Continue shopping
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl border border-gray-200 bg-gray-50 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <p className="text-gray-700 font-medium">No orders yet.</p>
          <p className="text-sm text-gray-500 mt-1">Place your first order from the cart.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-sm text-gray-500">Order #{order.orderNumber}</p>
                  <p className="text-xs text-gray-400">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 uppercase tracking-wide">
                    {order.status}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 uppercase tracking-wide">
                    {order.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="mt-3 space-y-1 text-sm text-gray-700">
                {order.items.slice(0, 3).map((item) => (
                  <p key={item.id}>
                    {item.productName} x {item.quantity}
                  </p>
                ))}
                {order.items.length > 3 ? (
                  <p className="text-xs text-gray-500">+{order.items.length - 3} more items</p>
                ) : null}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-500">Total</span>
                <span className="text-lg font-semibold text-gray-900">${order.total.toFixed(2)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
