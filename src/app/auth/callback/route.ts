import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { sanitizeRedirectPath } from "@/modules/auth/service";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error_code");
  const next = sanitizeRedirectPath(searchParams.get("next"));
  const isLocalEnv = process.env.NODE_ENV === "development";
  const redirectOrigin = isLocalEnv ? origin : new URL(getAppUrl()).origin;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(next, redirectOrigin));
    }
  }

  const loginUrl = new URL("/login", redirectOrigin);
  loginUrl.searchParams.set(
    "error",
    error === "signup_disabled" ? "invite_only" : "auth_callback_failed"
  );
  return NextResponse.redirect(loginUrl);
}
