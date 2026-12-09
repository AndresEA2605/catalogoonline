"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

interface ShareLinkButtonProps {
  title: string;
  text: string;
  children: string;
  path?: string;
  disabled?: boolean;
  disabledMessage?: string;
  className?: string;
}

export function ShareLinkButton({
  title,
  text,
  children,
  path,
  disabled = false,
  disabledMessage = "Este catálogo aún no está publicado.",
  className = "",
}: ShareLinkButtonProps) {
  const [sharedUrl, setSharedUrl] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function share() {
    const sharePath = path ?? (window.location.pathname === "/" ? "/" : window.location.pathname);
    const url = path ? new URL(path, window.location.origin).toString() : new URL(sharePath, window.location.origin).toString();
    setSharedUrl(url);
    setMessage("");
    setErrorMessage("");

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        setMessage("Enlace compartido.");
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setErrorMessage(error instanceof Error ? error.message : "No se pudo abrir la opción para compartir.");
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setMessage("Enlace copiado.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "No se pudo copiar el enlace.");
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={share}
        disabled={disabled}
        className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-55 sm:px-4 sm:text-sm ${className}`}
      >
        <Share2 className="size-4 shrink-0" aria-hidden="true" />
        {children}
      </button>
      {disabled ? (
        <span className="max-w-56 text-right text-xs text-muted-foreground">{disabledMessage}</span>
      ) : sharedUrl ? (
        <div className="max-w-64 text-right text-xs leading-5" aria-live="polite">
          <p className={errorMessage ? "text-destructive" : "text-muted-foreground"}>{errorMessage || message || "Enlace listo para compartir:"}</p>
          <a href={sharedUrl} target="_blank" rel="noreferrer" className="break-all font-medium text-primary underline underline-offset-2">
            {sharedUrl}
          </a>
        </div>
      ) : null}
    </div>
  );
}
