import { NextRequest, NextResponse } from 'next/server';
import { PaymentStatus } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/auth';

function createOrderNumber() {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TRK-${timestamp}-${random}`;
}

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const limitParam = Number(url.searchParams.get('limit') ?? 20);
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 20;

  const orders = await prisma.order.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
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

export async function POST(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const requestedAddressId = typeof body?.addressId === 'string' ? body.addressId : null;
    const promoCode = typeof body?.promoCode === 'string' ? body.promoCode.trim() || null : null;
    const deliveryNotes =
      typeof body?.deliveryNotes === 'string' ? body.deliveryNotes.trim() || null : null;

    const cart = await prisma.cart.findFirst({
      where: { userId: session.id },
      orderBy: { updatedAt: 'desc' },
      select: { id: true },
    });

    if (!cart) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            price: true,
            stockQuantity: true,
            isActive: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const unavailable = cartItems.find((item) => !item.product.isActive || item.product.stockQuantity < item.quantity);
    if (unavailable) {
      return NextResponse.json(
        { error: `Item unavailable or out of stock: ${unavailable.product.name}` },
        { status: 400 },
      );
    }

    let address = null;
    if (requestedAddressId) {
      address = await prisma.address.findFirst({
        where: { id: requestedAddressId, userId: session.id },
        select: { id: true },
      });
    }

    if (!address) {
      address = await prisma.address.findFirst({
        where: { userId: session.id },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
        select: { id: true },
      });
    }

    if (!address) {
      return NextResponse.json(
        { error: 'Please add a delivery address before placing an order' },
        { status: 400 },
      );
    }

    const subtotal = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    const deliveryFee = subtotal > 120 ? 0 : 7.99;
    const discountAmount = 0;
    const total = subtotal + deliveryFee - discountAmount;

    const createdOrder = await prisma.$transaction(async (tx) => {
      for (const item of cartItems) {
        const stockUpdate = await tx.product.updateMany({
          where: {
            id: item.productId,
            stockQuantity: { gte: item.quantity },
          },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new Error(`Insufficient stock for ${item.product.name}`);
        }
      }

      const order = await tx.order.create({
        data: {
          orderNumber: createOrderNumber(),
          userId: session.id,
          addressId: address.id,
          status: 'pending',
          paymentStatus: PaymentStatus.PAID,
          subtotal,
          deliveryFee,
          discountAmount,
          total,
          promoCode,
          deliveryNotes,
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              price: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: {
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
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return order;
    });

    return NextResponse.json(
      {
        order: {
          ...createdOrder,
          subtotal: Number(createdOrder.subtotal),
          deliveryFee: Number(createdOrder.deliveryFee),
          discountAmount: Number(createdOrder.discountAmount),
          total: Number(createdOrder.total),
          items: createdOrder.items.map((item) => ({
            ...item,
            price: Number(item.price),
          })),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to place order';
    const status = message.startsWith('Insufficient stock') ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
