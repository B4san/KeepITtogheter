import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const userId = request.cookies.get('user_id')
  const { pathname } = request.nextUrl

  // Protect /boards routes
  if (pathname.startsWith('/boards') && !userId) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  // Redirect to boards if already logged in
  if ((pathname.startsWith('/auth') || pathname === '/') && userId) {
    return NextResponse.redirect(new URL('/boards', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/boards/:path*', '/auth/:path*', '/'],
}
