'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

type FormValues = {
  name: string;
  slug: string;
  icon: string;
  image: string;
  sortOrder: string;
  isActive: boolean;
};

type Props = {
  onCreated: () => Promise<void> | void;
};

function toSlug(input: string) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function CategoryForm({ onCreated }: Props) {
  const [form, setForm] = useState<FormValues>({
    name: '',
    slug: '',
    icon: '',
    image: '',
    sortOrder: '0',
    isActive: true,
  });
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? e.target.checked : undefined;

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'name' ? { slug: toSlug(value) } : {}),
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
      fd.append('folder', 'trilok/categories');

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Upload failed');
        return;
      }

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
    if (uploading) return;

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          slug: toSlug(form.slug || form.name),
          sortOrder: Number(form.sortOrder || 0),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Failed to create category');
        return;
      }

      setSuccess('Category created successfully');
      setForm({
        name: '',
        slug: '',
        icon: '',
        image: '',
        sortOrder: '0',
        isActive: true,
      });
      setImagePreview('');
      if (fileInputRef.current) fileInputRef.current.value = '';

      await onCreated();
    } catch {
      setError('Failed to create category');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Add New Category</h2>

      {error && (
        <div className="p-3 rounded-lg text-sm border bg-red-50 border-red-200 text-red-700">{error}</div>
      )}
      {success && (
        <div className="p-3 rounded-lg text-sm border bg-green-50 border-green-200 text-green-700">{success}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input
            name="name"
            required
            value={form.name}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
            placeholder="e.g. Fruits & Vegetables"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
          <input
            name="slug"
            required
            value={form.slug}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#006400]"
            placeholder="fruits-vegetables"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Icon (emoji optional)</label>
          <input
            name="icon"
            value={form.icon}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
            placeholder="🥬"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
          <input
            name="sortOrder"
            type="number"
            min="0"
            value={form.sortOrder}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Category Image</label>
        <div className="flex items-start gap-4">
          <div className="relative w-28 h-28 rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center">
            {imagePreview ? (
              <>
                <Image src={imagePreview} alt="Category preview" fill className="object-cover" unoptimized />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </>
            ) : (
              <Upload className="w-7 h-7 text-gray-300" />
            )}
          </div>

          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              id="category-image-upload"
              onChange={handleImageUpload}
            />
            <label
              htmlFor="category-image-upload"
              className={`inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium cursor-pointer transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload image'}
            </label>
            <p className="text-xs text-gray-400">Optional. Use if category should show image card.</p>
          </div>
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          name="isActive"
          checked={form.isActive}
          onChange={onChange}
          className="w-4 h-4 rounded border-gray-300 text-[#006400] focus:ring-[#006400]"
        />
        Active category
      </label>

      <div>
        <Button type="submit" isLoading={saving} disabled={uploading}>
          Create Category
        </Button>
      </div>
    </form>
  );
}
