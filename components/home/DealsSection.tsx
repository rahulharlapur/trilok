import Link from 'next/link';
import prisma from '@/lib/prisma';
import ProductCard from '@/components/products/ProductCard';

export default async function DealsSection() {
  const dealProducts = await prisma.product.findMany({
    where: {
      isActive: true,
      OR: [
        { isOnSale: true },
        { discount: { not: null } },
        { originalPrice: { not: null } },
        { badgeType: { in: ['specials', 'sale', 'half-price'] } },
      ],
    },
    orderBy: [{ isOnSale: 'desc' }, { updatedAt: 'desc' }],
    take: 12,
    include: {
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });

  if (dealProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-10 bg-white" aria-labelledby="great-value-heading">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <h2 id="great-value-heading" className="text-2xl md:text-3xl font-bold text-gray-900">
            Helping you find great value
          </h2>
          <Link href="/products" className="text-sm font-medium text-[#006400] hover:underline">
            View all products
          </Link>
        </div>

        <div className="overflow-x-auto pb-2 -mx-1">
          <div className="flex items-stretch gap-4 min-w-max px-1 snap-x snap-mandatory">
            {dealProducts.map((product) => (
              <div key={product.id} className="w-[220px] sm:w-[240px] snap-start">
                <ProductCard
                  id={product.id}
                  name={product.name}
                  price={Number(product.price)}
                  originalPrice={product.originalPrice ? Number(product.originalPrice) : null}
                  image={product.image}
                  unit={product.unit}
                  isOnSale={product.isOnSale}
                  discount={product.discount}
                  badgeText={product.badgeText}
                  badgeType={product.badgeType}
                  category={product.category}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
