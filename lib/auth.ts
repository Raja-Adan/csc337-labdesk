import Credentials from "next-auth/providers/credentials";
import type { NextAuthOptions, DefaultSession } from "next-auth";
import { api } from "./api";
declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & { role: string };
  }
  interface User {
    role: string;
    accessToken: string;
  }
}
export const auth: NextAuthOptions = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        username: { type: "text" },
        password: { type: "password" },
      },
      async authorize(c) {
        if (!c?.username || !c.password) return null;
        const res = await api("/auth/login", {
          method: "POST",
          body: JSON.stringify({ username: c.username, password: c.password }),
        });
        if (!res.ok) return null;
        const { user, accessToken } = await res.json();
        if (!accessToken || !["student", "staff"].includes(user?.role))
          return null;
        return {
          id: String(user.id ?? c.username),
          name: user.username ?? c.username,
          role: user.role,
          accessToken,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.role = String(token.role);
      return session;
    },
  },
};
