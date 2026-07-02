import { SignInPageContent } from "@/app/signin/signin-page-content"

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>
}) {
  const params = await searchParams
  const rawCallbackUrl = params.callbackUrl
  const callbackUrl = Array.isArray(rawCallbackUrl)
    ? rawCallbackUrl[0] ?? "/dashboard"
    : rawCallbackUrl ?? "/dashboard"

  return <SignInPageContent callbackUrl={callbackUrl} />
}
