"use client"

import { createContext, useContext } from "react"

export interface ISignInAuthUser {
  name: string
  email: string
  image?: string | null
}

const SignInAuthContext = createContext<ISignInAuthUser | null>(null)

interface SignInAuthProviderProps {
  user: ISignInAuthUser | null
  children: React.ReactNode
}

export function SignInAuthProvider({ user, children }: SignInAuthProviderProps) {
  return <SignInAuthContext.Provider value={user}>{children}</SignInAuthContext.Provider>
}

export function useSignInAuthUser() {
  return useContext(SignInAuthContext)
}
