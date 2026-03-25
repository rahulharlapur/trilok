import { NextRequest, NextResponse } from 'next/server';
import { PaymentStatus, UserRole } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session || session.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get('status');
  const paymentStatusParam = url.searchParams.get('paymentStatus');
  const paymentStatus =
    paymentStatusParam && Object.values(PaymentStatus).includes(paymentStatusParam as PaymentStatus)
      ? (paymentStatusParam as PaymentStatus)
      : undefined;

  const orders = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(paymentStatus ? { paymentStatus } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      address: {
        select: {
          fullName: true,
          phone: true,
          street: true,
          apartment: true,
          city: true,
          suburb: true,
          state: true,
          postalCode: true,
          country: true,
        },
      },
      items: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          productId: true,
          productName: true,
          price: true,
          quantity: true,
        },
      },
    },
    take: 100,
  });

  return NextResponse.json(
    {
      orders: orders.map((order) => ({
        ...order,
        subtotal: Number(order.subtotal),
        deliveryFee: Number(order.deliveryFee),
        discountAmount: Number(order.discountAmount),
        total: Number(order.total),
        items: order.items.map((item) => ({
          ...item,
          price: Number(item.price),
        })),
      })),
    },
    { status: 200 },
  );
}
