import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCartContext, getOrCreateCart, getCartTotals, setGuestCartCookie } from '@/lib/cart';

async function getExistingCartId(request: NextRequest) {
  const { userId, existingSessionId } = await getCartContext(request);

  if (userId) {
    const cart = await prisma.cart.findFirst({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true },
    });
    return cart?.id ?? null;
  }

  if (existingSessionId) {
    const cart = await prisma.cart.findFirst({
      where: { sessionId: existingSessionId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true },
    });
    return cart?.id ?? null;
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const productId = typeof body?.productId === 'string' ? body.productId : '';
    const quantity =
      typeof body?.quantity === 'number' && Number.isFinite(body.quantity)
        ? Math.max(1, Math.floor(body.quantity))
        : 1;

    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, isActive: true, stockQuantity: true },
    });

    if (!product || !product.isActive) {
      return NextResponse.json({ error: 'Product is unavailable' }, { status: 404 });
    }

    const { userId, existingSessionId } = await getCartContext(request);
    const { cart, createdSessionId } = await getOrCreateCart({
      userId,
      sessionId: existingSessionId,
    });

    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      select: {
        id: true,
        quantity: true,
      },
    });

    const nextQuantity = existingItem ? existingItem.quantity + quantity : quantity;

    if (nextQuantity > product.stockQuantity) {
      return NextResponse.json(
        { error: 'Requested quantity exceeds available stock' },
        { status: 400 },
      );
    }

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: nextQuantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
        },
      });
    }

    const totals = await getCartTotals(cart.id);

    const response = NextResponse.json(
      {
        success: true,
        ...totals,
      },
      { status: 200 },
    );

    setGuestCartCookie(response, createdSessionId);
    return response;
  } catch {
    return NextResponse.json({ error: 'Failed to add item to cart' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const productId = typeof body?.productId === 'string' ? body.productId : '';
    const quantity =
      typeof body?.quantity === 'number' && Number.isFinite(body.quantity)
        ? Math.max(1, Math.floor(body.quantity))
        : 1;

    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 });
    }

    const cartId = await getExistingCartId(request);
    if (!cartId) {
      return NextResponse.json({ error: 'Cart not found' }, { status: 404 });
    }

    const [product, cartItem] = await Promise.all([
      prisma.product.findUnique({
        where: { id: productId },
        select: { stockQuantity: true, isActive: true },
      }),
      prisma.cartItem.findUnique({
        where: {
          cartId_productId: {
            cartId,
            productId,
          },
        },
        select: { id: true },
      }),
    ]);

    if (!product || !product.isActive) {
      return NextResponse.json({ error: 'Product is unavailable' }, { status: 404 });
    }

    if (!cartItem) {
      return NextResponse.json({ error: 'Cart item not found' }, { status: 404 });
    }

    if (quantity > product.stockQuantity) {
      return NextResponse.json(
        { error: 'Requested quantity exceeds available stock' },
        { status: 400 },
      );
    }

    await prisma.cartItem.update({
      where: { id: cartItem.id },
      data: { quantity },
    });

    const totals = await getCartTotals(cartId);
    return NextResponse.json({ success: true, ...totals }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to update cart item' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const productId = typeof body?.productId === 'string' ? body.productId : '';

    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 });
    }

    const cartId = await getExistingCartId(request);
    if (!cartId) {
      return NextResponse.json({ error: 'Cart not found' }, { status: 404 });
    }

    await prisma.cartItem.deleteMany({
      where: {
        cartId,
        productId,
      },
    });

    const totals = await getCartTotals(cartId);
    return NextResponse.json({ success: true, ...totals }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to remove cart item' }, { status: 500 });
  }
}
