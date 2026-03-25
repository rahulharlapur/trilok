import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') ?? '').trim();
  const limitParam = Number(searchParams.get('limit') ?? '8');
  const take = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 20) : 8;

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { slug: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    orderBy: [{ isOnSale: 'desc' }, { updatedAt: 'desc' }],
    take,
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      image: true,
      unit: true,
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });

  return NextResponse.json({
    products: products.map((p) => ({
      ...p,
      price: Number(p.price),
    })),
  });
}
