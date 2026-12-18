import crypto from 'node:crypto';

const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const JWKS_URI = 'https://www.googleapis.com/oauth2/v3/certs';

export function googleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function callbackUrl(request) {
  if (process.env.GOOGLE_REDIRECT_URI) return process.env.GOOGLE_REDIRECT_URI;
  return new URL('/api/auth/google/callback', request.url).toString();
}

export function googleAuthUrl({ redirectUri, state }) {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
    access_type: 'online',
  });
  return `${AUTH_ENDPOINT}?${params.toString()}`;
}

export async function exchangeCode(code, redirectUri) {
  const body = new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });

  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Google menolak penukaran kode otorisasi.');
  const data = await res.json();
  if (!data.id_token) throw new Error('Google tidak mengirim id_token.');
  return data;
}

let jwksCache = { keys: null, until: 0 };

async function googleKeys(force = false) {
  if (!force && jwksCache.keys && Date.now() < jwksCache.until) return jwksCache.keys;

  const res = await fetch(JWKS_URI, { cache: 'no-store' });
  if (!res.ok) throw new Error('Gagal mengambil kunci publik Google.');
  const data = await res.json();
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') ?? '')?.[1] ?? 3600);
  jwksCache = { keys: data.keys ?? [], until: Date.now() + Math.max(60, maxAge) * 1000 };
  return jwksCache.keys;
}

function verifySignature(idToken, keys) {
  const [header64, payload64, signature64] = idToken.split('.');
  const header = JSON.parse(Buffer.from(header64, 'base64url').toString('utf8'));
  if (header.alg !== 'RS256') return { status: 'alg' };

  const jwk = keys.find((key) => key.kid === header.kid);
  if (!jwk) return { status: 'unknown-key' };

  const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const valid = crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${header64}.${payload64}`),
    publicKey,
    Buffer.from(signature64, 'base64url')
  );
  if (!valid) return { status: 'bad-signature' };

  return {
    status: 'ok',
    payload: JSON.parse(Buffer.from(payload64, 'base64url').toString('utf8')),
  };
}

/**
 * Memverifikasi id_token Google: tanda tangan RS256 (JWKS resmi), issuer,
 * audience, masa berlaku, dan status email terverifikasi.
 */
export async function verifyGoogleIdToken(idToken) {
  const token = String(idToken ?? '');
  if (token.split('.').length !== 3) throw new Error('Format id_token tidak valid.');

  let result = verifySignature(token, await googleKeys());
  if (result.status === 'unknown-key') {
    // Kunci mungkin baru dirotasi Google — ambil ulang sekali.
    result = verifySignature(token, await googleKeys(true));
  }
  if (result.status === 'alg') throw new Error('Algoritma tanda tangan tidak didukung.');
  if (result.status !== 'ok') throw new Error('Tanda tangan id_token tidak valid.');

  const payload = result.payload;
  const audience = process.env.GOOGLE_CLIENT_ID;
  const issuer = payload.iss;
  const sekarang = Math.floor(Date.now() / 1000);

  if (payload.aud !== audience) throw new Error('id_token bukan untuk aplikasi ini.');
  if (issuer !== 'accounts.google.com' && issuer !== 'https://accounts.google.com') {
    throw new Error('Issuer id_token tidak dikenal.');
  }
  if (!payload.exp || payload.exp < sekarang - 60) throw new Error('id_token sudah kedaluwarsa.');
  if (payload.email_verified !== true && payload.email_verified !== 'true') {
    throw new Error('Email akun Google belum terverifikasi.');
  }
  if (!payload.email) throw new Error('Akun Google tidak memiliki email.');

  return payload;
}
