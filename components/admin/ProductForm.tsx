'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Upload, X } from 'lucide-react';
import {Button} from '@/components/ui/Button';

type Category = { id: string; name: string };

type ProductFormValues = {
  name: string;
  slug: string;
  description: string;
  price: string;
  originalPrice: string;
  image: string;
  categoryId: string;
  unit: string;
  stockQuantity: string;
  isOnSale: boolean;
  discount: string;
  badgeText: string;
  badgeType: string;
  isActive: boolean;
};

type Props = {
  categories: Category[];
  initialValues?: Partial<ProductFormValues>;
  productId?: string;
};

const UNITS = ['each', 'kg', 'g', 'L', 'ml', 'pack', 'bunch', 'loaf', 'tub', 'bottle', 'bag', 'tin', 'block', 'tube'];
const BADGE_TYPES = ['specials', 'new', 'sale', 'everyday-market', 'half-price'];

const EMPTY: ProductFormValues = {
  name: '', slug: '', description: '', price: '', originalPrice: '',
  image: '', categoryId: '', unit: 'each', stockQuantity: '0',
  isOnSale: false, discount: '', badgeText: '', badgeType: '', isActive: true,
};

function toSlug(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function ProductForm({ categories, initialValues, productId }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormValues>({ ...EMPTY, ...initialValues });
  const [imagePreview, setImagePreview] = useState<string>(initialValues?.image ?? '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'name' && !productId ? { slug: toSlug(value) } : {}),
    }));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const localPreview = URL.createObjectURL(file);
    setImagePreview(localPreview);
    setUploading(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Upload failed'); return; }
      setForm((prev) => ({ ...prev, image: data.url }));
      setImagePreview(data.url);
    } catch {
      setError('Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  function clearImage() {
    setImagePreview('');
    setForm((prev) => ({ ...prev, image: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (uploading) {
      return;
    }
    if (!form.image) { setError('Please upload a product image'); return; }
    setError('');
    setSaving(true);

    const payload = {
      ...form,
      price: parseFloat(form.price),
      originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
      stockQuantity: parseInt(form.stockQuantity, 10),
    };

    try {
      const url = productId ? `/api/admin/products/${productId}` : '/api/admin/products';
      const method = productId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Failed to save product'); return; }
      router.push('/admin/products');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {error && (
        <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Image Upload */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
        <h2 className="font-semibold text-gray-800">Product Image</h2>
        <div className="flex items-start gap-4">
          <div className="relative w-32 h-32 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center bg-gray-50 overflow-hidden shrink-0">
            {imagePreview ? (
              <>
                <Image src={imagePreview} alt="Preview" fill className="object-cover" unoptimized />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </>
            ) : (
              <Upload className="w-8 h-8 text-gray-300" />
            )}
          </div>
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleImageUpload}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className={`inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium cursor-pointer transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload image'}
            </label>
            <p className="text-xs text-gray-400">JPEG, PNG, WebP or AVIF · max 5 MB</p>
            {uploading && (
              <p className="text-xs text-[#006400]">Uploading to Cloudinary...</p>
            )}
          </div>
        </div>
      </div>

      {/* Basic Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">Basic Information</h2>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input name="name" required value={form.name} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
              placeholder="e.g. Organic Bananas" />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
            <input name="slug" required value={form.slug} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400] font-mono"
              placeholder="organic-bananas" />
            <p className="text-xs text-gray-400 mt-1">Auto-generated from name, must be unique</p>
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={onChange} rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400] resize-none"
              placeholder="Optional product description" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select name="categoryId" required value={form.categoryId} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400] bg-white">
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unit *</label>
            <select name="unit" required value={form.unit} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400] bg-white">
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Pricing & Stock */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">Pricing & Stock</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price ($) *</label>
            <input name="price" type="number" required step="0.01" min="0" value={form.price} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
              placeholder="4.99" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Original Price ($)</label>
            <input name="originalPrice" type="number" step="0.01" min="0" value={form.originalPrice} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
              placeholder="6.99" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Qty</label>
            <input name="stockQuantity" type="number" min="0" value={form.stockQuantity} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
              placeholder="100" />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <input id="isOnSale" name="isOnSale" type="checkbox" checked={form.isOnSale} onChange={onChange}
            className="w-4 h-4 rounded border-gray-300 text-[#006400] focus:ring-[#006400]" />
          <label htmlFor="isOnSale" className="text-sm font-medium text-gray-700">On sale</label>
        </div>

        {form.isOnSale && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Discount label</label>
            <input name="discount" value={form.discount} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
              placeholder='e.g. "Save $2" or "20% OFF"' />
          </div>
        )}
      </div>

      {/* Badge */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">Badge (optional)</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Badge Text</label>
            <input name="badgeText" value={form.badgeText} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
              placeholder='e.g. "New" or "Half Price"' />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Badge Type</label>
            <select name="badgeType" value={form.badgeType} onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400] bg-white">
              <option value="">None</option>
              {BADGE_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-3">
          <input id="isActive" name="isActive" type="checkbox" checked={form.isActive} onChange={onChange}
            className="w-4 h-4 rounded border-gray-300 text-[#006400] focus:ring-[#006400]" />
          <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
            Active — visible on the storefront
          </label>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" isLoading={saving} disabled={uploading} size="lg">
          {productId ? 'Save changes' : 'Create product'}
        </Button>
        <Button type="button" variant="secondary" size="lg" onClick={() => router.push('/admin/products')}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
