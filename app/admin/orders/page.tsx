"use client";

import { useCallback, useEffect, useState } from 'react';

type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

type AdminOrder = {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';
  total: number;
  user: {
    name: string;
    email: string;
  };
  items: Array<{
    id: string;
    productName: string;
    quantity: number;
    price: number;
  }>;
};

const STATUS_ACTIONS: Record<OrderStatus, Array<{ label: string; value: OrderStatus; tone: 'primary' | 'danger' | 'neutral' }>> = {
  pending: [
    { label: 'Accept', value: 'confirmed', tone: 'primary' },
    { label: 'Cancel', value: 'cancelled', tone: 'danger' },
  ],
  confirmed: [
    { label: 'Start Packing', value: 'processing', tone: 'primary' },
    { label: 'Cancel', value: 'cancelled', tone: 'danger' },
  ],
  processing: [
    { label: 'Mark Shipped', value: 'shipped', tone: 'primary' },
    { label: 'Cancel', value: 'cancelled', tone: 'danger' },
  ],
  shipped: [{ label: 'Mark Delivered', value: 'delivered', tone: 'primary' }],
  delivered: [],
  cancelled: [],
};

function actionClassName(tone: 'primary' | 'danger' | 'neutral') {
  if (tone === 'primary') {
    return 'bg-[#006400] text-white hover:bg-[#004d00]';
  }

  if (tone === 'danger') {
    return 'bg-red-600 text-white hover:bg-red-700';
  }

  return 'bg-gray-100 text-gray-700 hover:bg-gray-200';
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/orders', { cache: 'no-store' });
      const data = await response.json();

      if (!response.ok) {
        setError(data?.error ?? 'Failed to load orders');
        setOrders([]);
        return;
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch {
      setError('Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  async function updateStatus(orderId: string, status: OrderStatus) {
    setError('');
    setUpdatingOrderId(orderId);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error ?? 'Failed to update order status');
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: data.order.status as OrderStatus,
              }
            : order,
        ),
      );
    } catch {
      setError('Failed to update order status');
    } finally {
      setUpdatingOrderId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-sm text-gray-500">Store order queue ({orders.length})</p>
      </div>

      {error ? (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((row) => (
            <div key={row} className="h-28 bg-gray-100 border border-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-500">
          No orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-sm text-gray-500">Order #{order.orderNumber}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(order.createdAt).toLocaleString()} · {order.user.name} ({order.user.email})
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

              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-1 text-sm text-gray-700">
                {order.items.map((item) => (
                  <p key={item.id}>
                    {item.productName} x {item.quantity}
                  </p>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-500">Total</span>
                <span className="text-lg font-semibold text-gray-900">${Number(order.total).toFixed(2)}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {STATUS_ACTIONS[order.status].length === 0 ? (
                  <span className="text-xs text-gray-500">No further actions available</span>
                ) : (
                  STATUS_ACTIONS[order.status].map((action) => (
                    <button
                      key={action.value}
                      onClick={() => void updateStatus(order.id, action.value)}
                      disabled={updatingOrderId === order.id}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-60 ${actionClassName(action.tone)}`}
                    >
                      {updatingOrderId === order.id ? 'Updating...' : action.label}
                    </button>
                  ))
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
