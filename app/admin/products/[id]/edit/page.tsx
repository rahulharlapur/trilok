import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import ProductForm from '@/components/admin/ProductForm';

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) notFound();

  const initialValues = {
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    price: String(product.price),
    originalPrice: product.originalPrice ? String(product.originalPrice) : '',
    image: product.image,
    categoryId: product.categoryId,
    unit: product.unit,
    stockQuantity: String(product.stockQuantity),
    isOnSale: product.isOnSale,
    discount: product.discount ?? '',
    badgeText: product.badgeText ?? '',
    badgeType: product.badgeType ?? '',
    isActive: product.isActive,
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
      <p className="text-sm text-gray-500 -mt-4">{product.name}</p>
      <ProductForm categories={categories} initialValues={initialValues} productId={id} />
    </div>
  );
}
