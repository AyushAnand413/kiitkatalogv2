import { NextRequest, NextResponse } from "next/server"

// ============================================================
// RATE LIMIT CONFIGURATION
// ============================================================

type RateLimitTier = "page" | "api-read" | "auth-write" | "presigned"

interface TierConfig {
  limit: number
  windowMs: number
}

const TIER_CONFIG: Record<RateLimitTier, TierConfig> = {
  /** Normal page views — generous to allow fast tab switching */
  page:         { limit: 60, windowMs: 60_000 },
  /** Public read-only API endpoints (semesters, subjects, papers) */
  "api-read":   { limit: 60, windowMs: 60_000 },
  /** Auth flows + swap mutations — tighter to prevent brute-force */
  "auth-write": { limit: 20, windowMs: 60_000 },
  /** Presigned R2 URL generation — real infra cost per call */
  presigned:    { limit: 30, windowMs: 60_000 },
}

// ============================================================
// IN-MEMORY RATE LIMIT STORE
// ============================================================

interface RateLimitEntry {
  count: number
  resetAt: number
}

/**
 * Keyed by `${ip}:${tier}` so each IP gets independent buckets
 * per tier. Worst case ~1 MB for 10K unique IPs — negligible.
 */
const store = new Map<string, RateLimitEntry>()

/** Purge expired entries every N requests to prevent unbounded growth */
const CLEANUP_INTERVAL = 500
let requestsSinceCleanup = 0

function cleanupExpiredEntries() {
  const now = Date.now()
  for (const [key, entry] of store) {
    if (now >= entry.resetAt) {
      store.delete(key)
    }
  }
}

// ── Rate limit check ──────────────────────────────────────────────────────────

interface RateLimitResult {
  allowed: boolean
  limit: number
  remaining: number
  retryAfterSeconds: number
}

function checkRateLimit(ip: string, tier: RateLimitTier): RateLimitResult {
  // Lazy cleanup
  requestsSinceCleanup++
  if (requestsSinceCleanup >= CLEANUP_INTERVAL) {
    requestsSinceCleanup = 0
    cleanupExpiredEntries()
  }

  const config = TIER_CONFIG[tier]
  const key = `${ip}:${tier}`
  const now = Date.now()

  let entry = store.get(key)

  // Window expired or first request — start fresh
  if (!entry || now >= entry.resetAt) {
    entry = { count: 1, resetAt: now + config.windowMs }
    store.set(key, entry)
    return {
      allowed: true,
      limit: config.limit,
      remaining: config.limit - 1,
      retryAfterSeconds: 0,
    }
  }

  // Within window — increment
  entry.count++

  if (entry.count > config.limit) {
    const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000)
    return {
      allowed: false,
      limit: config.limit,
      remaining: 0,
      retryAfterSeconds,
    }
  }

  return {
    allowed: true,
    limit: config.limit,
    remaining: config.limit - entry.count,
    retryAfterSeconds: 0,
  }
}

// ============================================================
// REQUEST CLASSIFICATION
// ============================================================

/**
 * Maps a request pathname to a rate-limit tier.
 * Returns `null` for paths that should NOT be rate limited
 * (admin API, NextAuth callbacks handled by Auth.js, static assets).
 */
function classifyRequest(pathname: string): RateLimitTier | null {
  // ── Excluded paths (no rate limiting) ─────────────────────
  // Admin API — already behind session + role checks
  if (pathname.startsWith("/api/admin")) return null
  // NextAuth internal callbacks — handled by Auth.js itself
  if (pathname.startsWith("/api/auth")) return null

  // ── Presigned URL generation (tightest) ───────────────────
  if (pathname.startsWith("/api/r2-read-url")) return "presigned"

  // ── Auth-adjacent & write endpoints ───────────────────────
  if (pathname.startsWith("/api/swap")) return "auth-write"

  // ── Public read-only API ──────────────────────────────────
  if (pathname.startsWith("/api/")) return "api-read"

  // ── Page views ────────────────────────────────────────────
  return "page"
}

// ============================================================
// IP EXTRACTION
// ============================================================

function getClientIp(request: NextRequest): string {
  // x-forwarded-for is standard for Vercel, Cloudflare, nginx
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    // Can be comma-separated list; leftmost is the real client
    return forwarded.split(",")[0].trim()
  }

  return request.headers.get("x-real-ip") ?? "unknown"
}

// ============================================================
// 429 RESPONSE BUILDERS
// ============================================================

function buildApiRateLimitResponse(result: RateLimitResult): NextResponse {
  return NextResponse.json(
    {
      success: false,
      message: "Too many requests. Please slow down and try again shortly.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSeconds),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": "0",
      },
    }
  )
}

function buildPageRateLimitResponse(result: RateLimitResult): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Slow Down — KIIT Katalog</title>
  <style>
    body {
      font-family: Inter, system-ui, -apple-system, sans-serif;
      display: flex; align-items: center; justify-content: center;
      min-height: 100vh; margin: 0;
      background: #fafafa; color: #18181b;
    }
    .container { text-align: center; max-width: 420px; padding: 2rem; }
    h1 { font-size: 1.5rem; font-weight: 600; letter-spacing: -0.025em; margin-bottom: 0.5rem; }
    p { color: #71717a; line-height: 1.6; }
    .retry { margin-top: 1.5rem; font-size: 0.875rem; color: #2f8d46; font-weight: 500; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Whoa, slow down!</h1>
    <p>You're making requests a bit too fast. Take a breather and try again in a few seconds.</p>
    <p class="retry">Retry in ${result.retryAfterSeconds}s</p>
  </div>
</body>
</html>`

  return new NextResponse(html, {
    status: 429,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Retry-After": String(result.retryAfterSeconds),
      "X-RateLimit-Limit": String(result.limit),
      "X-RateLimit-Remaining": "0",
    },
  })
}

// ============================================================
// PROXY FUNCTION
// ============================================================

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ── 1. Rate limiting ────────────────────────────────────────
  const tier = classifyRequest(pathname)

  if (tier) {
    const ip = getClientIp(request)
    const result = checkRateLimit(ip, tier)

    if (!result.allowed) {
      // API routes get JSON, pages get a styled HTML page
      return pathname.startsWith("/api/")
        ? buildApiRateLimitResponse(result)
        : buildPageRateLimitResponse(result)
    }

    // Attach rate-limit headers to successful responses for observability
    const response = NextResponse.next()
    response.headers.set("X-RateLimit-Limit", String(result.limit))
    response.headers.set("X-RateLimit-Remaining", String(result.remaining))

    // ── 2. Auth redirects (only for protected page routes) ────
    if (pathname.startsWith("/admin") || pathname.startsWith("/swap")) {
      const sessionCookie =
        request.cookies.get("authjs.session-token") ??
        request.cookies.get("__Secure-authjs.session-token")

      if (!sessionCookie) {
        const signInUrl = new URL("/signin", request.url)
        signInUrl.searchParams.set("callbackUrl", pathname)
        return NextResponse.redirect(signInUrl)
      }
    }

    return response
  }

  // ── 3. Non-rate-limited paths (admin API, auth callbacks) ──
  // Still run auth redirects for admin/swap page routes
  if (pathname.startsWith("/admin") || pathname.startsWith("/swap")) {
    const sessionCookie =
      request.cookies.get("authjs.session-token") ??
      request.cookies.get("__Secure-authjs.session-token")

    if (!sessionCookie) {
      const signInUrl = new URL("/signin", request.url)
      signInUrl.searchParams.set("callbackUrl", pathname)
      return NextResponse.redirect(signInUrl)
    }
  }

  return NextResponse.next()
}

// ============================================================
// MATCHER — targets all public routes, excludes static assets
// ============================================================

export const config = {
  matcher: [
    /*
     * Match all routes EXCEPT:
     * - _next/static (compiled assets)
     * - _next/image (image optimization)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - Static file extensions (.png, .jpg, .svg, .webp, .ico, .woff2)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|.*\\.(?:png|jpg|jpeg|svg|webp|ico|woff2?)$).*)",
  ],
}