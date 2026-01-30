import { cookies } from 'next/headers'

const AUTH_COOKIE = 'filevault_auth'
const AUTH_PASSWORD = process.env.AUTH_PASSWORD ?? ''

/** Проверка, включена ли авторизация (задан пароль в env). */
export function isAuthEnabled(): boolean {
  return AUTH_PASSWORD.length > 0
}

/** Проверка пароля. */
export function verifyPassword(password: string): boolean {
  if (!isAuthEnabled()) return true
  return password === AUTH_PASSWORD
}

/** Установка cookie авторизации (простой токен). */
export async function setAuthCookie() {
  const cookieStore = await cookies()
  cookieStore.set(AUTH_COOKIE, 'authenticated', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 дней
    path: '/',
  })
}

/** Проверка авторизации по cookie. */
export async function isAuthenticated(): Promise<boolean> {
  if (!isAuthEnabled()) return true
  const cookieStore = await cookies()
  const authCookie = cookieStore.get(AUTH_COOKIE)
  return authCookie?.value === 'authenticated'
}

/** Удаление cookie авторизации (logout). */
export async function clearAuthCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(AUTH_COOKIE)
}
