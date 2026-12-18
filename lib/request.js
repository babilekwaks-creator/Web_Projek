import { headers } from 'next/headers';

const TRUST_PROXY =
  process.env.TRUST_PROXY === 'true' || process.env.TRUST_PROXY === '1';

function normalisasiIp(value) {
  const ip = String(value ?? '').trim();
  if (!ip) return '';
  // IPv6-mapped IPv4 (::ffff:127.0.0.1) -> 127.0.0.1
  const mapped = ip.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i);
  if (mapped) return mapped[1];
  if (ip === '::1') return '127.0.0.1';
  return ip.slice(0, 100);
}

function ipDariHeaders(h) {
  const forwarded = h.get('x-forwarded-for') || '';
  const dariForwarded = forwarded.split(',')[0]?.trim();
  return normalisasiIp(
    dariForwarded ||
      h.get('x-real-ip') ||
      h.get('cf-connecting-ip') ||
      h.get('true-client-ip') ||
      h.get('x-client-ip') ||
      h.get('fastly-client-ip') ||
      h.get('x-vercel-forwarded-for') ||
      ''
  );
}

/**
 * Alamat IP untuk rate limiting.
 *
 * Header forwarding hanya dipercaya bila TRUST_PROXY=true, yaitu ketika aplikasi
 * benar-benar berada di belakang proxy tepercaya yang menimpa header tersebut.
 * Jika tidak, kunci tetap aman (memakai "direct") sehingga klien tidak bisa
 * menyiasati batas login dengan memalsukan header.
 */
export async function ipDariRequest() {
  const h = await headers();
  if (!TRUST_PROXY) return 'direct';
  return ipDariHeaders(h) || 'unknown';
}

/**
 * Alamat IP best-effort untuk audit log.
 *
 * Mencoba membaca header forwarding umum (berguna saat di belakang proxy/CDN).
 * Jika tidak ada header (mis. akses langsung/local dev tanpa proxy), fallback ke
 * "direct" karena IP socket tidak tersedia dari Server Action Next.js.
 */
export async function ipDariAudit() {
  const h = await headers();
  return ipDariHeaders(h) || 'direct';
}
