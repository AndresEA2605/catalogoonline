import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ROOT_DOMAIN } from "@/lib/domain";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    callbackUrl.searchParams.set("next", "/auth/accept-invite");
    return NextResponse.redirect(callbackUrl);
  }

  const isPrivateOrAuthRoute =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/auth" ||
    pathname.startsWith("/auth/");
  const isLegalRoute = ["/terminos", "/privacidad", "/seguridad", "/solicitudes"].includes(pathname);

  if (!isPrivateOrAuthRoute && !isLegalRoute) {
    const host = request.headers.get("host")?.toLowerCase().split(":")[0];
    if (host && !host.endsWith(".vercel.app")) {
      const reserved = new Set([
        "www", "app", "api", "admin", "dashboard", "auth", "login",
        "register", "catalog", "storefront",
      ]);
      let tenant: string | null = null;

      if (host.endsWith(".localhost")) {
        const label = host.slice(0, -".localhost".length);
        if (label && !label.includes(".") && !reserved.has(label)) tenant = label;
      } else if (host.endsWith(`.${ROOT_DOMAIN}`)) {
        const label = host.slice(0, -(ROOT_DOMAIN.length + 1));
        if (label && !label.includes(".") && !reserved.has(label)) tenant = label;
      }

      if (tenant) {
        const url = request.nextUrl.clone();
        url.pathname = `/catalog/${tenant}${pathname === "/" ? "" : pathname}`;
        return NextResponse.rewrite(url);
      }
    }
  }

  const isCatalogPreview =
    pathname.startsWith("/catalog/") &&
    request.nextUrl.searchParams.get("preview") === "1";

  if (isPrivateOrAuthRoute || isCatalogPreview) {
    return updateSession(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
