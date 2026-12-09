import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivateOrAuthRoute =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/auth" ||
    pathname.startsWith("/auth/");

  if (!isPrivateOrAuthRoute) {
    const host = request.headers.get("host")?.toLowerCase().split(":")[0];
    if (host && !host.endsWith(".vercel.app")) {
      const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "catalogo.com")
        .toLowerCase()
        .replace(/^\.+|\.+$/g, "");
      const reserved = new Set([
        "www", "app", "api", "admin", "dashboard", "auth", "login",
        "register", "catalog", "storefront",
      ]);
      let tenant: string | null = null;

      if (host.endsWith(".localhost")) {
        const label = host.slice(0, -".localhost".length);
        if (label && !label.includes(".") && !reserved.has(label)) tenant = label;
      } else if (host.endsWith(`.${rootDomain}`)) {
        const label = host.slice(0, -(rootDomain.length + 1));
        if (label && !label.includes(".") && !reserved.has(label)) tenant = label;
      } else if (host !== rootDomain && host !== "localhost") {
        tenant = `domain--${host}`;
      }

      if (tenant) {
        const url = request.nextUrl.clone();
        url.pathname = `/catalog/${tenant}${pathname === "/" ? "" : pathname}`;
        return NextResponse.rewrite(url);
      }
    }
  }

  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
