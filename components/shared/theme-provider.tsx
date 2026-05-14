'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'

// ── ThemeProvider ─────────────────────────────────────────────────────────────
// Wraps the app in next-themes so the dark/light toggle persists to localStorage.
// Attribute "class" — next-themes adds/removes the "dark" class on <html>,
// which activates our .dark CSS variable overrides in globals.css.

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  )
}
