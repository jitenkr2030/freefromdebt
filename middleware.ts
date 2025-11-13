import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { securityMiddleware } from '@/lib/middleware/security'

export async function middleware(request: NextRequest) {
  // Apply security middleware
  const securityResponse = await securityMiddleware(request)
  
  // If security middleware returns a response (like rate limit exceeded), return it
  if (securityResponse.status !== 200) {
    return securityResponse
  }

  // Protected routes that require authentication
  const protectedRoutes = [
    '/dashboard',
    '/settings',
    '/notifications',
    '/api/debts',
    '/api/budgets',
    '/api/payments',
    '/api/user',
    '/api/ai',
    '/api/gamification',
    '/api/data',
  ]

  const isProtectedRoute = protectedRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  )

  // Public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/auth/signin',
    '/auth/signup',
    '/api/auth',
    '/api/health',
  ]

  const isPublicRoute = publicRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  )

  // If accessing protected route without authentication, redirect to signin
  if (isProtectedRoute && !isPublicRoute) {
    // Check for session token in cookies or headers
    const sessionToken = request.cookies.get('next-auth.session-token')?.value ||
                         request.headers.get('authorization')?.replace('Bearer ', '')

    if (!sessionToken) {
      // For API routes, return 401
      if (request.nextUrl.pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }
      
      // For page routes, redirect to signin
      const signinUrl = new URL('/auth/signin', request.url)
      signinUrl.searchParams.set('callbackUrl', request.nextUrl.pathname)
      return NextResponse.redirect(signinUrl)
    }
  }

  // Add security headers to all responses
  const response = NextResponse.next()
  
  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  
  // Remove sensitive headers
  response.headers.delete('x-powered-by')
  response.headers.delete('server')

  return response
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