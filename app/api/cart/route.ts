import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCartContext, getOrCreateCart, getCartTotals, setGuestCartCookie } from '@/lib/cart';

export async function GET(request: NextRequest) {
  const { userId, existingSessionId } = await getCartContext(request);

  const hasCartIdentifier = Boolean(userId || existingSessionId);
  if (!hasCartIdentifier) {
    return NextResponse.json({ items: [], totalItems: 0, totalPrice: 0 }, { status: 200 });
  }

  const { cart, createdSessionId } = await getOrCreateCart({
    userId,
    sessionId: existingSessionId,
  });

  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          image: true,
          price: true,
          unit: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const totals = await getCartTotals(cart.id);

  const response = NextResponse.json(
    {
      items: items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        product: {
          ...item.product,
          price: Number(item.product.price),
        },
      })),
      ...totals,
    },
    { status: 200 },
  );

  setGuestCartCookie(response, createdSessionId);
  return response;
}
