import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { googleAuthUrl, callbackUrl, googleConfigured } from '@/lib/google';

const STATE_COOKIE = 'pd_oauth_state';

function gagal(request, pesan) {
  const url = new URL('/login', request.url);
  url.searchParams.set('err', pesan);
  return NextResponse.redirect(url);
}

export async function GET(request) {
  if (!googleConfigured()) {
    return gagal(
      request,
      'Masuk dengan Google belum dikonfigurasi. Isi GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env.local.'
    );
  }

  const state = randomBytes(24).toString('base64url');
  const response = NextResponse.redirect(
    googleAuthUrl({ redirectUri: callbackUrl(request), state })
  );
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  });
  return response;
}
