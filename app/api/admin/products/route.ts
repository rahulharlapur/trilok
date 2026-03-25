import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/auth';

export async function GET() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: { category: { select: { id: true, name: true } } },
  });
  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session || session.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const {
      name, slug, description, price, originalPrice, image,
      categoryId, unit, stockQuantity, isOnSale, discount,
      badgeText, badgeType, isActive,
    } = body;

    if (!name || !slug || !price || !image || !categoryId || !unit) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: 'A product with this slug already exists' }, { status: 409 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description: description || null,
        price,
        originalPrice: originalPrice || null,
        image,
        categoryId,
        unit,
        stockQuantity: stockQuantity ?? 0,
        isOnSale: isOnSale ?? false,
        discount: discount || null,
        badgeText: badgeText || null,
        badgeType: badgeType || null,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
