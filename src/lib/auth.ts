import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { API_BASE_URL, fetchJson } from "@/lib/api";
import type { DummyAuthResponse } from "@/types/dummyjson";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET ?? "development-only-secret-change-me",
  providers: [
    CredentialsProvider({
      id: "dummyjson",
      name: "DummyJSON",
      credentials: {
        username: {
          label: "Username",
          type: "text",
          placeholder: "emilys",
        },
        password: {
          label: "Password",
          type: "password",
          placeholder: "emilyspass",
        },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const user = await fetchJson<DummyAuthResponse>(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          body: JSON.stringify({
            username: credentials.username,
            password: credentials.password,
            expiresInMins: 60,
          }),
        }).catch(() => null);

        if (!user) {
          return null;
        }

        const accessToken = user.accessToken ?? user.token;

        if (!accessToken) {
          return null;
        }

        return {
          id: String(user.id),
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          image: user.image,
          username: user.username,
          accessToken,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.accessToken = user.accessToken;
      }

      return token;
    },
    session({ session, token }) {
      session.accessToken = token.accessToken;
      session.user = {
        ...session.user,
        id: token.id,
        username: token.username,
      };

      return session;
    },
  },
};
