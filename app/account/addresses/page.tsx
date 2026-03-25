'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

type Address = {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  street: string;
  apartment: string | null;
  city: string;
  suburb: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export default function AddressPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    label: '',
    fullName: '',
    phone: '',
    street: '',
    apartment: '',
    city: '',
    suburb: '',
    state: '',
    postalCode: '',
    country: 'Australia',
    isDefault: false,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login?next=/account/addresses');
      return;
    }

    void loadAddresses();
  }, [authLoading, user, router]);

  async function loadAddresses() {
    setLoading(true);
    try {
      const response = await fetch('/api/addresses', { cache: 'no-store' });
      const data = await response.json();
      setAddresses(Array.isArray(data.addresses) ? data.addresses : []);
    } finally {
      setLoading(false);
    }
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? e.target.checked : undefined;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const response = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Failed to save address');
        return;
      }

      setForm({
        label: '',
        fullName: '',
        phone: '',
        street: '',
        apartment: '',
        city: '',
        suburb: '',
        state: '',
        postalCode: '',
        country: 'Australia',
        isDefault: false,
      });

      await loadAddresses();
    } catch {
      setError('Failed to save address');
    } finally {
      setSaving(false);
    }
  }

  async function makeDefault(id: string) {
    await fetch(`/api/addresses/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ makeDefault: true }),
    });
    await loadAddresses();
  }

  async function removeAddress(id: string) {
    const confirmed = window.confirm('Delete this address?');
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await fetch(`/api/addresses/${id}`, { method: 'DELETE' });
      await loadAddresses();
    } finally {
      setDeletingId(null);
    }
  }

  const defaultAddress = useMemo(() => addresses.find((a) => a.isDefault), [addresses]);

  if (authLoading || (!user && !authLoading)) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="h-10 w-48 bg-gray-200 rounded animate-pulse" />
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Delivery Addresses</h1>
        <p className="text-sm text-gray-500 mt-1">Manage where you want your order delivered.</p>
      </div>

      {defaultAddress && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-green-900 mb-1">Current default delivery address</p>
          <p className="text-sm text-green-800">
            {defaultAddress.street}, {defaultAddress.suburb}, {defaultAddress.city}, {defaultAddress.state} {defaultAddress.postalCode}
          </p>
        </div>
      )}

      {error && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}

      <form onSubmit={onSubmit} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-gray-900">Add New Address</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="label" value={form.label} onChange={onChange} placeholder="Label (Home, Work)"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
          <input name="fullName" required value={form.fullName} onChange={onChange} placeholder="Full Name"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
          <input name="phone" required value={form.phone} onChange={onChange} placeholder="Phone"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
          <input name="street" required value={form.street} onChange={onChange} placeholder="Street Address"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
          <input name="apartment" value={form.apartment} onChange={onChange} placeholder="Apartment / Unit (optional)"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
          <input name="city" required value={form.city} onChange={onChange} placeholder="City"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
          <input name="suburb" required value={form.suburb} onChange={onChange} placeholder="Suburb"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
          <input name="state" required value={form.state} onChange={onChange} placeholder="State"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
          <input name="postalCode" required value={form.postalCode} onChange={onChange} placeholder="Postal Code"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" name="isDefault" checked={form.isDefault} onChange={onChange}
            className="w-4 h-4 rounded border-gray-300 text-[#006400] focus:ring-[#006400]" />
          Set as default address
        </label>

        <div>
          <Button type="submit" isLoading={saving}>Save Address</Button>
        </div>
      </form>

      <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Saved Addresses</h2>
          <span className="text-xs text-gray-400">{addresses.length} total</span>
        </div>

        {loading ? (
          <div className="p-5 text-sm text-gray-500">Loading addresses...</div>
        ) : addresses.length === 0 ? (
          <div className="p-5 text-sm text-gray-500">No delivery addresses yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {addresses.map((address) => (
              <div key={address.id} className="px-5 py-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-gray-900">{address.label || 'Address'}</p>
                    {address.isDefault && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-700">{address.fullName} • {address.phone}</p>
                  <p className="text-sm text-gray-500">
                    {address.street}
                    {address.apartment ? `, ${address.apartment}` : ''}, {address.suburb}, {address.city}, {address.state} {address.postalCode}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!address.isDefault && (
                    <Button type="button" variant="secondary" size="sm" onClick={() => void makeDefault(address.id)}>
                      Make default
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => void removeAddress(address.id)}
                    disabled={deletingId === address.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    {deletingId === address.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
