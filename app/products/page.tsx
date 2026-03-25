import Link from 'next/link';
import prisma from '@/lib/prisma';
import ProductCard from '@/components/products/ProductCard';

export const metadata = { title: 'All Products — Trilok' };

type ProductsPageProps = {
  searchParams?: Promise<{
    q?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const rawQuery = resolvedSearchParams?.q ?? '';
  const query = rawQuery.trim().slice(0, 100);

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: 'insensitive' } },
                { description: { contains: query, mode: 'insensitive' } },
                { slug: { contains: query, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: { category: { select: { name: true, slug: true } } },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">All Products</h1>
      {query ? (
        <p className="text-sm text-gray-500 mb-6">
          Showing results for <span className="font-semibold text-gray-700">&quot;{query}&quot;</span>
        </p>
      ) : (
        <div className="mb-6" />
      )}

      {/* Category filter pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          href="/products"
          className="px-4 py-1.5 rounded-full bg-[#006400] text-white text-sm font-medium"
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products/${cat.slug}`}
            className="px-4 py-1.5 rounded-full border border-gray-300 text-sm font-medium text-gray-600 hover:border-[#006400] hover:text-[#006400] transition-colors"
          >
            {cat.icon} {cat.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">No products found.</p>
          {query && (
            <Link href="/products" className="mt-3 inline-block text-sm text-[#006400] hover:underline">
              Clear search
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              name={p.name}
              price={Number(p.price)}
              originalPrice={p.originalPrice ? Number(p.originalPrice) : null}
              image={p.image}
              unit={p.unit}
              isOnSale={p.isOnSale}
              discount={p.discount}
              badgeText={p.badgeText}
              badgeType={p.badgeType}
              category={p.category}
            />
          ))}
        </div>
      )}
    </div>
  );
}
