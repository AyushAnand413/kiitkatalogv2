// ── Navigation Cache ──────────────────────────────────────────────────────────
// Client-side localStorage utility to remember the user's dashboard navigation state.
//
// Flow:
//   1. User navigates: school → branch → semester → subject
//   2. Each step is cached: { school, branch, semesterId }
//   3. On returning to /dashboard, restore the deepest cached state
//   4. Clicking "Browse PYQs" in nav or any back button clears relevant cache layers
//
// Cache structure:
//   {
//     school: 'SCSE',
//     branch: 'CSE',
//     semesterId: '507f1f77bcf86cd799439011'  // MongoDB ObjectId
//   }

const CACHE_KEY = 'kiit-katalog-nav-state'

export interface NavCache {
  school?:     string
  branch?:     string
  semesterId?: string
}

// ── Read cache ────────────────────────────────────────────────────────────────

export function getNavCache(): NavCache {
  if (typeof window === 'undefined') return {}

  try {
    const stored = localStorage.getItem(CACHE_KEY)
    if (!stored) return {}
    return JSON.parse(stored) as NavCache
  } catch {
    return {}
  }
}

// ── Write cache ───────────────────────────────────────────────────────────────

export function setNavCache(cache: NavCache): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

// ── Update cache (merge with existing) ───────────────────────────────────────

export function updateNavCache(partial: Partial<NavCache>): void {
  const current = getNavCache()
  setNavCache({ ...current, ...partial })
}

// ── Clear cache layers ────────────────────────────────────────────────────────

export function clearNavCache(): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.removeItem(CACHE_KEY)
  } catch {
    // Silently fail
  }
}

// Clear only semester selection (back from subject browser to semester tabs)
export function clearSemesterCache(): void {
  const current = getNavCache()
  delete current.semesterId
  setNavCache(current)
}

// Clear branch + semester (back from subject browser to branch selector)
export function clearBranchCache(): void {
  const current = getNavCache()
  delete current.branch
  delete current.semesterId
  setNavCache(current)
}

// Clear school + branch + semester (back to school selector or "Browse PYQs" clicked)
export function clearSchoolCache(): void {
  clearNavCache()
}
