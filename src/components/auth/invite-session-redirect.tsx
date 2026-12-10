"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function InviteSessionRedirect() {
  const router = useRouter();
  const handled = useRef(false);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const searchParams = new URLSearchParams(window.location.search);
    const accessToken =
      hashParams.get("access_token") ?? searchParams.get("access_token");
    const refreshToken =
      hashParams.get("refresh_token") ?? searchParams.get("refresh_token");
    const hasAuthError =
      hashParams.has("error") ||
      hashParams.has("error_code") ||
      searchParams.has("error") ||
      searchParams.has("error_code");

    if (handled.current || (!accessToken && !hasAuthError)) {
      return;
    }

    handled.current = true;

    if (hasAuthError || !accessToken || !refreshToken) {
      router.replace("/login?error=auth_callback_failed");
      return;
    }

    const completeInvite = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error) {
        console.error("No se pudo recuperar la sesión de invitación.", error);
        router.replace("/login?error=auth_callback_failed");
        return;
      }

      if (!data.session) {
        router.replace("/login?error=auth_callback_failed");
        return;
      }

      router.replace("/auth/accept-invite");
    };

    void completeInvite();
  }, [router]);

  return null;
}
