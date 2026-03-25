import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/auth';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const session = await getSessionFromRequest(request);
  if (!session || session.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const name = typeof body?.name === 'string' ? body.name.trim() : undefined;
    const slug = typeof body?.slug === 'string' ? body.slug.trim() : undefined;
    const icon =
      body?.icon === null
        ? null
        : typeof body?.icon === 'string'
          ? body.icon.trim() || null
          : undefined;
    const image =
      body?.image === null
        ? null
        : typeof body?.image === 'string'
          ? body.image.trim() || null
          : undefined;
    const sortOrder =
      typeof body?.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? Math.max(0, Math.floor(body.sortOrder))
        : undefined;
    const isActive = typeof body?.isActive === 'boolean' ? body.isActive : undefined;

    if (slug) {
      const existing = await prisma.category.findUnique({ where: { slug } });
      if (existing && existing.id !== id) {
        return NextResponse.json({ error: 'A category with this slug already exists' }, { status: 409 });
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(slug !== undefined ? { slug } : {}),
        ...(icon !== undefined ? { icon } : {}),
        ...(image !== undefined ? { image } : {}),
        ...(sortOrder !== undefined ? { sortOrder } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
    });

    return NextResponse.json({ category }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const session = await getSessionFromRequest(request);
  if (!session || session.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = await params;

    const linkedProducts = await prisma.product.count({ where: { categoryId: id } });
    if (linkedProducts > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category while products are linked to it' },
        { status: 409 },
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
