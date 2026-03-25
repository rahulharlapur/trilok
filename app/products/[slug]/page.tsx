import { notFound } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import ProductCard from '@/components/products/ProductCard';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return {};
  return { title: `${category.name} — Trilok` };
}

export default async function CategoryProductsPage({ params }: Props) {
  const { slug } = await params;

  const [category, allCategories] = await Promise.all([
    prisma.category.findUnique({
      where: { slug },
      include: {
        products: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' },
          include: { category: { select: { name: true, slug: true } } },
        },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  if (!category) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/products" className="hover:text-[#006400] transition-colors">All Products</Link>
        <span>/</span>
        <span className="text-gray-800 font-medium">{category.icon} {category.name}</span>
      </nav>

      <div className="flex items-baseline justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {category.icon} {category.name}
        </h1>
        <span className="text-sm text-gray-400">{category.products.length} products</span>
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          href="/products"
          className="px-4 py-1.5 rounded-full border border-gray-300 text-sm font-medium text-gray-600 hover:border-[#006400] hover:text-[#006400] transition-colors"
        >
          All
        </Link>
        {allCategories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products/${cat.slug}`}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              cat.slug === slug
                ? 'bg-[#006400] text-white'
                : 'border border-gray-300 text-gray-600 hover:border-[#006400] hover:text-[#006400]'
            }`}
          >
            {cat.icon} {cat.name}
          </Link>
        ))}
      </div>

      {category.products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-2">No products in this category yet.</p>
          <Link href="/products" className="text-[#006400] hover:underline text-sm">
            Browse all products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {category.products.map((p) => (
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
