import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { q, ensureUserProfileSchema } from './db';
import { roleLabel } from './format';

export const SESSION_COOKIE = 'pd_session';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 hari
const DEV_SECRET = 'perpustakaan-digital-secret-dev';
const SECRET = process.env.SESSION_SECRET || DEV_SECRET;

if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET wajib diisi di environment produksi.');
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  };
}

function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}

function verify(payload, signature) {
  const expected = sign(payload);
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function passwordFingerprint(passwordHash) {
  // Sidik jari singkat agar sesi lama otomatis tidak valid setelah sandi berubah.
  return crypto.createHash('sha256').update(String(passwordHash ?? '')).digest('base64url').slice(0, 16);
}

export function createSessionToken(userId, passwordHash = '') {
  const payload = Buffer.from(
    JSON.stringify({
      uid: Number(userId),
      exp: Date.now() + MAX_AGE * 1000,
      pwd: passwordFingerprint(passwordHash),
    })
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export async function setSession(userId, passwordHash = '') {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(userId, passwordHash), sessionCookieOptions());
}

export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const [payload, signature] = token.split('.');
  if (!payload || !signature || !verify(payload, signature)) return null;

  let data;
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!data?.uid || !data?.exp || data.exp < Date.now()) return null;

  // Pastikan kolom profil ada, lalu ambil data user.
  try {
    await ensureUserProfileSchema();
  } catch {
    // abaikan: fallback query di bawah tetap aman
  }

  let rows;
  try {
    rows = await q(
      'SELECT UserID, Username, Email, NamaLengkap, Alamat, Role, FotoProfil, IsBlocked, Password FROM user WHERE UserID=?',
      [data.uid]
    );
  } catch {
    try {
      rows = await q(
        'SELECT UserID, Username, Email, NamaLengkap, Alamat, Role, FotoProfil, Password FROM user WHERE UserID=?',
        [data.uid]
      );
    } catch {
      rows = await q(
        'SELECT UserID, Username, Email, NamaLengkap, Alamat, Role, Password FROM user WHERE UserID=?',
        [data.uid]
      );
    }
  }
  const user = rows[0] ?? null;
  if (!user) return null;
  if (Number(user.IsBlocked) === 1) return null;

  // Sesi harus membawa sidik jari password agar reset/ganti sandi bisa meng-invalidasi sesi lama.
  const expectedPwd = passwordFingerprint(user.Password);
  if (!data.pwd || data.pwd !== expectedPwd) return null;

  delete user.Password;
  return user;
}

export async function requireUser(roles = []) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(
      '/login?err=' +
        encodeURIComponent('Silakan masuk terlebih dahulu untuk membuka halaman tersebut.')
    );
  }
  if (roles.length > 0 && !roles.includes(user.Role)) {
    redirect(
      '/dashboard?err=' +
        encodeURIComponent(
          'Akses ditolak. Halaman ini hanya untuk ' + roles.map(roleLabel).join(', ') + '.'
        )
    );
  }
  return user;
}
