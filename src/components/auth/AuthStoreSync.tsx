"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";

export function AuthStoreSync() {
  const { data: session, status } = useSession();
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  useEffect(() => {
    if (status === "authenticated") {
      setAuth(session?.accessToken ?? null, {
        id: session?.user?.id,
        name: session?.user?.name,
        email: session?.user?.email,
        image: session?.user?.image,
        username: session?.user?.username,
      });
    }

    if (status === "unauthenticated") {
      clearAuth();
    }
  }, [clearAuth, session, setAuth, status]);

  return null;
}
