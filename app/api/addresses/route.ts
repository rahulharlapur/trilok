import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const addresses = await prisma.address.findMany({
    where: { userId: session.id },
    orderBy: [{ isDefault: 'desc' }, { city: 'asc' }],
  });

  return NextResponse.json({ addresses }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const label = typeof body?.label === 'string' ? body.label.trim() : null;
    const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
    const street = typeof body?.street === 'string' ? body.street.trim() : '';
    const apartment = typeof body?.apartment === 'string' ? body.apartment.trim() : null;
    const city = typeof body?.city === 'string' ? body.city.trim() : '';
    const suburb = typeof body?.suburb === 'string' ? body.suburb.trim() : '';
    const state = typeof body?.state === 'string' ? body.state.trim() : '';
    const postalCode = typeof body?.postalCode === 'string' ? body.postalCode.trim() : '';
    const country = typeof body?.country === 'string' && body.country.trim() ? body.country.trim() : 'Australia';
    const requestedDefault = typeof body?.isDefault === 'boolean' ? body.isDefault : false;

    if (!fullName || !phone || !street || !city || !suburb || !state || !postalCode) {
      return NextResponse.json(
        { error: 'fullName, phone, street, city, suburb, state and postalCode are required' },
        { status: 400 },
      );
    }

    const existingCount = await prisma.address.count({ where: { userId: session.id } });
    const isDefault = existingCount === 0 || requestedDefault;

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: session.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: session.id,
        label,
        fullName,
        phone,
        street,
        apartment,
        city,
        suburb,
        state,
        postalCode,
        country,
        isDefault,
      },
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create address' }, { status: 500 });
  }
}
