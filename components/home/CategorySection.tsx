import Image from 'next/image';
import Link from 'next/link';
import prisma from '@/lib/prisma';

const CATEGORY_ICONS: Record<string, string> = {
  'fruits-vegetables': '🥬',
  'dairy-eggs': '🥛',
  'meat-seafood': '🥩',
  'bakery': '🍞',
  'pantry': '🫙',
  'frozen': '🧊',
  'drinks': '🥤',
  'snacks': '🍪',
  'health-beauty': '💄',
  'household': '🧹',
  'baby': '👶',
  'pet': '🐾',
};

export default async function CategorySection() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      slug: true,
      icon: true,
      image: true,
    },
  });

  if (categories.length === 0) {
    return null;
  }

  return (
    <section className="py-10 bg-[#f5f5f5]" aria-labelledby="category-section-heading">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <h2 
          id="category-section-heading" 
          className="text-2xl md:text-3xl font-bold text-gray-900 mb-6"
        >
          Shop by category
        </h2>

        {/* Categories Carousel Row */}
        <div className="-mx-1 overflow-x-auto pb-2">
          <div className="flex gap-5 min-w-max px-1 snap-x snap-mandatory">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products/${category.slug}`}
              className="group snap-start w-52 sm:w-60 bg-white rounded-2xl overflow-hidden hover:shadow-md transition-all duration-200 border border-transparent hover:border-[#d9eadb]"
            >
              <div className="relative h-36 sm:h-40 bg-[#e8f5e9]">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                    unoptimized
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <span className="text-4xl">{category.icon || CATEGORY_ICONS[category.slug] || '🛒'}</span>
                  </div>
                )}
              </div>

              <div className="p-4 sm:p-5">
                <p className="text-sm text-center text-gray-700 group-hover:text-[#006400] font-semibold transition-colors leading-tight min-h-[2.5rem]">
                  {category.name}
                </p>
              </div>
            </Link>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}
