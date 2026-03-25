import Link from 'next/link';
import Image from 'next/image';
import { Package, Plus } from 'lucide-react';
import prisma from '@/lib/prisma';

export default async function AdminDashboardPage() {
  const [productCount, categoryCount] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
  ]);

  const recentProducts = await prisma.product.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { category: { select: { name: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#006400] text-white text-sm font-medium rounded-lg hover:bg-[#004d00] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-[#006400]" />
            </div>
            <span className="text-sm font-medium text-gray-500">Total Products</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{productCount}</p>
          <Link href="/admin/products" className="text-xs text-[#006400] hover:underline mt-1 inline-block">
            View all →
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-[#006400]" />
            </div>
            <span className="text-sm font-medium text-gray-500">Categories</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{categoryCount}</p>
        </div>
      </div>

      {/* Recent products */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recently Added Products</h2>
          <Link href="/admin/products" className="text-sm text-[#006400] hover:underline">
            View all
          </Link>
        </div>
        <div className="divide-y divide-gray-100">
          {recentProducts.map((p) => (
            <div key={p.id} className="flex items-center gap-4 px-6 py-3">
              {p.image && (
                <Image
                  src={p.image}
                  alt={p.name}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-lg object-cover border border-gray-100"
                  unoptimized
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                <p className="text-xs text-gray-400">{p.category.name}</p>
              </div>
              <span className="text-sm font-semibold text-gray-700">${Number(p.price).toFixed(2)}</span>
              <Link
                href={`/admin/products/${p.id}/edit`}
                className="text-xs text-[#006400] hover:underline shrink-0"
              >
                Edit
              </Link>
            </div>
          ))}
          {recentProducts.length === 0 && (
            <p className="px-6 py-8 text-sm text-gray-400 text-center">No products yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
