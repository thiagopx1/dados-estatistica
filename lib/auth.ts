// Login com Neon Auth. Se as variáveis não existirem, o site funciona sem login.
import { createNeonAuth } from '@neon/auth/next/server';

export const authOn = !!(process.env.NEON_AUTH_BASE_URL && (process.env.NEON_AUTH_COOKIE_SECRET || '').length >= 32);

let _auth: ReturnType<typeof createNeonAuth> | null = null;
export function getAuth() {
  if (!authOn) return null;
  if (!_auth) {
    _auth = createNeonAuth({
      baseUrl: process.env.NEON_AUTH_BASE_URL!,
      cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
    });
  }
  return _auth;
}
