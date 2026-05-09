import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"

// Placeholder for auth handler config
const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn() {
      // Logic for assigning ADMIN vs STUDENT role will go here.
      return true;
    }
  }
})

export { handler as GET, handler as POST }
