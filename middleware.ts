import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const AUTH_COOKIE = 'filevault_auth'
const AUTH_PASSWORD = process.env.AUTH_PASSWORD ?? ''

function isAuthEnabled(): boolean {
  return AUTH_PASSWORD.length > 0
}

export function middleware(request: NextRequest) {
  // Если авторизация не включена (нет пароля в env), пропускаем всех
  if (!isAuthEnabled()) {
    return NextResponse.next()
  }

  const { pathname } = request.nextUrl

  // Разрешаем доступ к /login и статическим ресурсам
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/auth/login') ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|css|js)$/)
  ) {
    return NextResponse.next()
  }

  // Проверяем cookie авторизации
  const authCookie = request.cookies.get(AUTH_COOKIE)
  const isAuthenticated = authCookie?.value === 'authenticated'

  if (!isAuthenticated) {
    // Редирект на страницу логина
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
