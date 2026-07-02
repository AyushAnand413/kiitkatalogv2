import { DefaultSession } from "next-auth"

type UserType = "admin" | "user"
type UserRole = "admin" | "superadmin" | "moderator" | "student" | "contributor"

declare module "next-auth" {
  interface Session {
    user: {
      role: UserRole
      userType: UserType
    } & DefaultSession["user"]
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole
    userType?: UserType
  }
}
