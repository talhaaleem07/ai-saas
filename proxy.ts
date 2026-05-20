import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Next.js 16 looks for a default or named function export called 'proxy'
export default auth(function proxy(req) {
  const { pathname } = req.nextUrl
  const isLoggedIn = !!req.auth

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register')
  const isProtectedPage = pathname.startsWith('/dashboard')

  // 1. If trying to access a protected page while logged out -> Send to Login
  if (isProtectedPage && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // 2. If trying to access login/register while already logged in -> Send to Dashboard
  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return NextResponse.next()
})

export const config = {
  // This matcher prevents the file from running on static assets, images, and internal routes
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}