"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Menu,
  ShieldCheck,
  Store,
  Users,
  X,
} from "lucide-react";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";

const navigationItems = [
  { href: "#admins", label: "Administradores", icon: ShieldCheck },
  { href: "#create-store", label: "Crear tienda", icon: Store },
  { href: "#profiles", label: "Perfiles de clientes", icon: Users },
  { href: "#stores", label: "Tiendas", icon: Store },
];

export function AdminMobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-label={isOpen ? "Cerrar menú de administración" : "Abrir menú de administración"}
        aria-expanded={isOpen}
        aria-controls="admin-mobile-navigation"
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-background text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {isOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
      </button>

      {isOpen ? (
        <div
          id="admin-mobile-navigation"
          className="absolute right-0 top-full z-[60] mt-2 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-border bg-card p-2 text-card-foreground shadow-xl"
        >
          <p className="px-3 pb-2 pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Navegación
          </p>
          <nav aria-label="Secciones de administración" className="grid gap-1">
            {navigationItems.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0 flex-1">{label}</span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
              </a>
            ))}
          </nav>
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-border/70 px-2 pt-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
      ) : null}
    </div>
  );
}
