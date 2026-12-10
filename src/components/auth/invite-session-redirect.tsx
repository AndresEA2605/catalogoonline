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
    const hasSessionToken =
      hashParams.has("access_token") || searchParams.has("access_token");
    const hasAuthError =
      hashParams.has("error") ||
      hashParams.has("error_code") ||
      searchParams.has("error") ||
      searchParams.has("error_code");

    if (handled.current || (!hasSessionToken && !hasAuthError)) {
      return;
    }

    handled.current = true;

    if (hasAuthError) {
      router.replace("/login?error=auth_callback_failed");
      return;
    }

    const completeInvite = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.auth.getSession();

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
