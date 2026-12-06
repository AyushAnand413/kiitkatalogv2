import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import dbConnect from "@/lib/mongodb"
import { User } from "@/models/user.model"
import { Admin } from "@/models/admin.model"

type SessionUserType = "admin" | "user"
type SessionRole = "admin" | "superadmin" | "moderator" | "student" | "contributor"

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
  callbacks: {
    // Gatekeeper — runs on every login attempt 1
    async signIn({ user }) {
      const email = user.email?.toLowerCase()
      if (!email) return false

      await dbConnect()

      // Admin allowlist: emails in ADMIN_EMAILS bypass the KIIT-only rule
      if (ADMIN_EMAILS.includes(email)) {
        await Admin.findOneAndUpdate(
          { email },
          {
            $setOnInsert: { email, role: "admin" },
            $set: { name: user.name ?? "" },
          },
          { upsert: true }
        )
        return true
      }

      // Everyone else must be a KIIT student
      if (!email.endsWith("@kiit.ac.in")) {
        return false
      }

      await User.findOneAndUpdate(
        { email },
        {
          $setOnInsert: { email, role: "student" },
          $set: { name: user.name ?? "", last_active_at: new Date() },
        },
        { upsert: true }
      )
      return true
    },

    // Attach role + userType to the JWT
    async jwt({ token, user }) {
      const email = (user?.email ?? token.email)?.toLowerCase()
      if (!email) return token

      await dbConnect()

      const admin = await Admin.findOne({ email, is_active: true }).lean()
      if (admin) {
        token.role = admin.role as SessionRole
        token.userType = "admin" satisfies SessionUserType
        return token
      }

      const dbUser = await User.findOne({ email, is_active: true }).lean()
      if (dbUser) {
        token.role = dbUser.role as SessionRole
        token.userType = "user" satisfies SessionUserType
      } else {
        delete token.role
        delete token.userType
      }

      return token
    },

    // Expose role + userType on the client session
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as SessionRole
        session.user.userType = token.userType as SessionUserType
      }
      return session
    },
  },
})