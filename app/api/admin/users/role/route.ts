import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/auth';

export async function PATCH(request: NextRequest) {
  const session = await getSessionFromRequest(request);

  if (!session || session.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const userId = typeof body?.userId === 'string' ? body.userId : '';
    const role = body?.role;

    if (!userId || (role !== UserRole.CUSTOMER && role !== UserRole.ADMIN)) {
      return NextResponse.json({ error: 'userId and valid role are required' }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json({ user }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to update user role' }, { status: 500 });
  }
}
