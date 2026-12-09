"use client";

import { useLayoutEffect } from "react";
import { SunMoon } from "lucide-react";

const THEME_COOKIE = "catalogo-theme";

function applySavedTheme() {
  const savedTheme = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${THEME_COOKIE}=`))
    ?.split("=")[1];
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = savedTheme ? decodeURIComponent(savedTheme) === "dark" : prefersDark;

  document.documentElement.classList.toggle("dark", isDark);
}

export function ThemeToggle() {
  useLayoutEffect(() => {
    applySavedTheme();
  }, []);

  function toggleTheme() {
    const theme = document.documentElement.classList.contains("dark")
      ? "light"
      : "dark";
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.cookie = `${THEME_COOKIE}=${encodeURIComponent(theme)}; path=/; max-age=31536000; SameSite=Lax`;
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Cambiar tema claro u oscuro"
      title="Cambiar tema"
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <SunMoon className="size-5" aria-hidden="true" />
    </button>
  );
}
