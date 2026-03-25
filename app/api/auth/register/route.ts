import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import prisma from '@/lib/prisma';
import { createSessionToken, hashPassword, setAuthCookie } from '@/lib/auth';

function parseRole(adminInviteCode?: string): UserRole {
  const expectedInvite = process.env.ADMIN_INVITE_CODE;
  if (expectedInvite && adminInviteCode === expectedInvite) {
    return UserRole.ADMIN; 
  }

  return UserRole.CUSTOMER;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const adminInviteCode = typeof body?.adminInviteCode === 'string' ? body.adminInviteCode : undefined;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: 'Email is already registered' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const role = parseRole(adminInviteCode);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    const token = await createSessionToken(user);
    const response = NextResponse.json({ user }, { status: 201 });
    setAuthCookie(response, token);

    return response;
  } catch {
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
  }
}
