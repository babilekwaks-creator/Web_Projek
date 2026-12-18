import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from '@/lib/auth';
import { ensureGoogleSchema } from '@/lib/db';
import {
  callbackUrl,
  exchangeCode,
  googleConfigured,
  verifyGoogleIdToken,
} from '@/lib/google';
import {
  createGoogleUser,
  findUserByEmail,
  findUserByGoogleSub,
  linkGoogleAccount,
} from '@/lib/queries';

const STATE_COOKIE = 'pd_oauth_state';

function kembali(request, path, key, pesan) {
  const url = new URL(path, request.url);
  url.searchParams.set(key, pesan);
  return url;
}

export async function GET(request) {
  if (!googleConfigured()) {
    return NextResponse.redirect(
      kembali(
        request,
        '/login',
        'err',
        'Masuk dengan Google belum dikonfigurasi. Isi GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env.local.'
      )
    );
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const stateCookie = request.cookies.get(STATE_COOKIE)?.value;

  if (url.searchParams.get('error')) {
    return NextResponse.redirect(
      kembali(request, '/login', 'err', 'Masuk dengan Google dibatalkan.')
    );
  }
  if (!code || !state || !stateCookie || state !== stateCookie) {
    return NextResponse.redirect(
      kembali(
        request,
        '/login',
        'err',
        'Sesi verifikasi Google tidak valid atau kedaluwarsa. Silakan coba lagi.'
      )
    );
  }

  let profil;
  try {
    const token = await exchangeCode(code, callbackUrl(request));
    profil = await verifyGoogleIdToken(token.id_token);
  } catch {
    return redirectGagal(request);
  }

  if (!profil.email) {
    return redirectGagal(request);
  }

  try {
    await ensureGoogleSchema();

    let pengguna = await findUserByGoogleSub(profil.sub);
    if (!pengguna) {
      const emailCocok = await findUserByEmail(profil.email);
      if (emailCocok) {
        if (emailCocok.GoogleSub && emailCocok.GoogleSub !== profil.sub) {
          return NextResponse.redirect(
            kembali(
              request,
              '/login',
              'err',
              'Email ini sudah terhubung dengan akun Google lain. Masuk memakai akun Google tersebut.'
            )
          );
        }
        await linkGoogleAccount(emailCocok.UserID, profil.sub);
        pengguna = emailCocok;
      } else {
        pengguna = await createGoogleUser({
          sub: profil.sub,
          email: profil.email,
          name: profil.name,
        });
      }
    }

    if (!pengguna) {
      return redirectGagal(request);
    }

    const response = NextResponse.redirect(
      kembali(
        request,
        '/dashboard',
        'ok',
        `Selamat datang, ${pengguna.NamaLengkap || 'pengguna'}. Email Anda terverifikasi oleh Google.`
      )
    );
    // Sertakan sidik jari password agar sesi ikut tidak valid jika sandi direset/diubah.
    response.cookies.set(
      SESSION_COOKIE,
      createSessionToken(pengguna.UserID, pengguna.Password ?? ''),
      sessionCookieOptions()
    );
    response.cookies.set(STATE_COOKIE, '', { path: '/', maxAge: 0, sameSite: 'lax', httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    return response;
  } catch {
    return redirectGagal(request);
  }
}

function redirectGagal(request) {
  return NextResponse.redirect(
    kembali(
      request,
      '/login',
      'err',
      'Verifikasi akun Google gagal. Pastikan email Google Anda aktif dan sudah terverifikasi, lalu coba lagi.'
    )
  );
}
