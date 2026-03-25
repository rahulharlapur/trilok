import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/auth';

const CART_SESSION_COOKIE = 'trilok_cart_session';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function getCartContext(request: NextRequest) {
  const authSession = await getSessionFromRequest(request);
  const userId = authSession?.id ?? null;
  const existingSessionId = request.cookies.get(CART_SESSION_COOKIE)?.value ?? null;

  return { userId, existingSessionId };
}

export async function getOrCreateCart(options: { userId: string | null; sessionId: string | null }) {
  const { userId, sessionId } = options;

  let cart = null;

  if (userId) {
    cart = await prisma.cart.findFirst({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  } else if (sessionId) {
    cart = await prisma.cart.findFirst({
      where: { sessionId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  if (cart) {
    return { cart, createdSessionId: null as string | null };
  }

  const createdSessionId = userId ? null : sessionId ?? randomUUID();

  cart = await prisma.cart.create({
    data: {
      userId,
      sessionId: createdSessionId,
    },
  });

  return { cart, createdSessionId };
}

export function setGuestCartCookie(response: NextResponse, sessionId: string | null) {
  if (!sessionId) {
    return;
  }

  response.cookies.set(CART_SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ONE_YEAR_SECONDS,
    path: '/',
  });
}

export async function getCartTotals(cartId: string) {
  const items = await prisma.cartItem.findMany({
    where: { cartId },
    include: {
      product: {
        select: {
          price: true,
        },
      },
    },
  });

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  return { totalItems, totalPrice };
}
