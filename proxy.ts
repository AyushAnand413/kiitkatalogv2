import { NextRequest, NextResponse } from 'next/server'

// ── Proxy — admin route protection ────────────────────────────────────────────
// Checks for a NextAuth session cookie before allowing access to /admin/*.
// Once NextAuth is fully configured, replace this with the NextAuth proxy:
//
//   import { auth } from './auth'
//   export const proxy = auth((req) => {
//     if (req.nextUrl.pathname.startsWith('/admin') && req.auth?.user?.role !== 'admin') {
//       return NextResponse.redirect(new URL('/signin', req.url))
//     }
//   })

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // TODO: uncomment when NextAuth is wired
    // const sessionCookie =
    //   request.cookies.get('next-auth.session-token') ??
    //   request.cookies.get('__Secure-next-auth.session-token')
    // if (!sessionCookie) {
    //   const signInUrl = new URL('/signin', request.url)
    //   signInUrl.searchParams.set('callbackUrl', request.nextUrl.pathname)
    //   return NextResponse.redirect(signInUrl)
    // }
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}