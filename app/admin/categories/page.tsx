'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Pencil, Trash2, Upload, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import CategoryForm from '@/components/admin/CategoryForm';

type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  image: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
};

type EditFormValues = {
  name: string;
  slug: string;
  icon: string;
  image: string;
  sortOrder: string;
  isActive: boolean;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditFormValues | null>(null);
  const [updating, setUpdating] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);
  const [uploadingEditImage, setUploadingEditImage] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/categories', { cache: 'no-store' });
      const data = await response.json();
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  function beginEdit(category: CategoryItem) {
    if (editingCategoryId === category.id) {
      cancelEdit();
      return;
    }

    setError('');
    setMessage('');
    setEditingCategoryId(category.id);
    setEditForm({
      name: category.name,
      slug: category.slug,
      icon: category.icon ?? '',
      image: category.image ?? '',
      sortOrder: String(category.sortOrder),
      isActive: category.isActive,
    });
  }

  function cancelEdit() {
    setEditingCategoryId(null);
    setEditForm(null);
  }

  function toSlug(input: string) {
    return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function onEditChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!editForm) return;
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? e.target.checked : undefined;

    setEditForm((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
        ...(name === 'name' ? { slug: toSlug(value) } : {}),
      };
    });
  }

  async function uploadEditImage(file: File) {
    setUploadingEditImage(true);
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
        setError(data.error ?? 'Image upload failed');
        return;
      }

      setEditForm((prev) => (prev ? { ...prev, image: data.url } : prev));
    } catch {
      setError('Image upload failed');
    } finally {
      setUploadingEditImage(false);
    }
  }

  async function saveEdit() {
    if (!editingCategoryId || !editForm) return;

    setError('');
    setMessage('');
    setUpdating(true);

    try {
      const response = await fetch(`/api/admin/categories/${editingCategoryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editForm.name,
          slug: toSlug(editForm.slug || editForm.name),
          icon: editForm.icon || null,
          image: editForm.image || null,
          sortOrder: Number(editForm.sortOrder || 0),
          isActive: editForm.isActive,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Failed to update category');
        return;
      }

      setMessage('Category updated successfully');
      cancelEdit();
      await loadCategories();
    } catch {
      setError('Failed to update category');
    } finally {
      setUpdating(false);
    }
  }

  async function deleteCategory(category: CategoryItem) {
    const confirmed = window.confirm(`Delete category \"${category.name}\"?`);
    if (!confirmed) return;

    setError('');
    setMessage('');
    setDeletingCategoryId(category.id);

    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Failed to delete category');
        return;
      }

      setMessage('Category deleted successfully');
      if (editingCategoryId === category.id) {
        cancelEdit();
      }
      await loadCategories();
    } catch {
      setError('Failed to delete category');
    } finally {
      setDeletingCategoryId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500">Create and manage product categories.</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setError('');
            setMessage('');
            setIsCreateOpen((prev) => !prev);
          }}
          variant={isCreateOpen ? 'secondary' : 'primary'}
          className="shrink-0"
        >
          <Plus className="w-4 h-4 mr-2" />
          {isCreateOpen ? 'Close' : 'Add New Category'}
        </Button>
      </div>

      {isCreateOpen && (
        <CategoryForm
          onCreated={async () => {
            await loadCategories();
            setIsCreateOpen(false);
            setMessage('Category created successfully');
            setError('');
          }}
        />
      )}

      {error && (
        <div className="p-3 rounded-lg text-sm border bg-red-50 border-red-200 text-red-700">{error}</div>
      )}
      {message && (
        <div className="p-3 rounded-lg text-sm border bg-green-50 border-green-200 text-green-700">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Existing Categories</h2>
          <span className="text-xs text-gray-400">{categories.length} total</span>
        </div>

        {loading ? (
          <div className="p-5 text-sm text-gray-500">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="p-5 text-sm text-gray-500">No categories found.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {categories.map((category) => (
              <div key={category.id}>
                <div className="px-5 py-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.name}
                        width={40}
                        height={40}
                        className="w-10 h-10 object-cover"
                        unoptimized
                      />
                    ) : (
                      <span>{category.icon || '🛒'}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{category.name}</p>
                    <p className="text-xs text-gray-400 font-mono">/{category.slug}</p>
                  </div>
                  <span className="text-xs text-gray-500">Order {category.sortOrder}</span>
                  <span className="text-xs text-gray-500">Products {category.productCount ?? 0}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      category.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {category.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <button
                    onClick={() => beginEdit(category)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
                  >
                    <Pencil className="w-3 h-3" />
                    {editingCategoryId === category.id ? 'Close' : 'Edit'}
                  </button>
                  <button
                    onClick={() => void deleteCategory(category)}
                    disabled={deletingCategoryId === category.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    {deletingCategoryId === category.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>

                {editingCategoryId === category.id && editForm && (
                  <div className="px-5 pb-4">
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                          <input name="name" value={editForm.name} onChange={onEditChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                          <input name="slug" value={editForm.slug} onChange={onEditChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#006400]" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                          <input name="icon" value={editForm.icon} onChange={onEditChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                          <input name="sortOrder" type="number" min="0" value={editForm.sortOrder} onChange={onEditChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#006400]" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
                        <div className="flex items-start gap-4">
                          <div className="relative w-24 h-24 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center">
                            {editForm.image ? (
                              <Image src={editForm.image} alt={editForm.name} fill className="object-cover" unoptimized />
                            ) : (
                              <span className="text-xl">{editForm.icon || '🛒'}</span>
                            )}
                          </div>
                          <div className="space-y-2">
                            <label className={`inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium cursor-pointer transition-colors ${uploadingEditImage ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}>
                              <Upload className="w-4 h-4" />
                              {uploadingEditImage ? 'Uploading...' : 'Upload new image'}
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/avif"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    void uploadEditImage(file);
                                  }
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => setEditForm((prev) => (prev ? { ...prev, image: '' } : prev))}
                              className="block text-xs text-red-600 hover:underline"
                            >
                              Remove image
                            </button>
                          </div>
                        </div>
                      </div>

                      <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          name="isActive"
                          checked={editForm.isActive}
                          onChange={onEditChange}
                          className="w-4 h-4 rounded border-gray-300 text-[#006400] focus:ring-[#006400]"
                        />
                        Active category
                      </label>

                      <div className="flex gap-2">
                        <Button type="button" isLoading={updating} disabled={uploadingEditImage} onClick={saveEdit}>
                          Save changes
                        </Button>
                        <Button type="button" variant="secondary" onClick={cancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
