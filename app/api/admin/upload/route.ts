import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { getSessionFromRequest } from '@/lib/auth';
import { uploadImage } from '@/lib/cloudinary';

export async function POST(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session || session.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folderValue = formData.get('folder');
    const folder = typeof folderValue === 'string' && folderValue.trim()
      ? folderValue.trim()
      : 'trilok/products';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only JPEG, PNG, WebP and AVIF images are allowed' },
        { status: 400 },
      );
    }

    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File must be under 5 MB' }, { status: 400 });
    }

    if (!folder.startsWith('trilok/')) {
      return NextResponse.json({ error: 'Invalid upload folder' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const url = await uploadImage(buffer, folder);

    return NextResponse.json({ url }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
