import { NextRequest, NextResponse } from 'next/server';

const DRIVE_FILE_ID = /^[a-zA-Z0-9_-]{10,}$/;

export async function GET(request: NextRequest) {
  const fileId = request.nextUrl.searchParams.get('fileId') || '';
  const resourceKey = request.nextUrl.searchParams.get('resourceKey');
  if (!DRIVE_FILE_ID.test(fileId)) {
    return NextResponse.json({ error: 'Invalid Google Drive file ID' }, { status: 400 });
  }

  const params = new URLSearchParams({ id: fileId, sz: 'w1600' });
  if (resourceKey && resourceKey.length <= 512) params.set('resourcekey', resourceKey);

  try {
    const response = await fetch(`https://drive.google.com/thumbnail?${params.toString()}`, {
      cache: 'no-store',
      redirect: 'follow',
    });
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.startsWith('image/')) {
      return NextResponse.json({ error: 'Google Drive thumbnail is unavailable' }, { status: 502 });
    }

    return new NextResponse(response.body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=300',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Google Drive thumbnail is unavailable' }, { status: 502 });
  }
}
