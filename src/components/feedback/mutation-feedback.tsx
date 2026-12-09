"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

type FeedbackNotice = {
  id: number;
  message: string;
  type: "success" | "error";
};

type MutationFeedbackContextValue = {
  notify: (type: FeedbackNotice["type"], message: string) => void;
};

const MutationFeedbackContext = createContext<MutationFeedbackContextValue | null>(null);

export function MutationFeedbackProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<FeedbackNotice | null>(null);
  const noticeId = useRef(0);

  const notify = useCallback((type: FeedbackNotice["type"], message: string) => {
    noticeId.current += 1;
    setNotice({ id: noticeId.current, type, message });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  return (
    <MutationFeedbackContext.Provider value={{ notify }}>
      {children}
      {notice ? (
        <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6">
          <div
            key={notice.id}
            role={notice.type === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm shadow-xl ${
              notice.type === "error"
                ? "border-destructive/30 bg-card text-destructive"
                : "border-primary/30 bg-card text-foreground"
            }`}
          >
            {notice.type === "error" ? (
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            )}
            <p className="min-w-0 flex-1 leading-5">{notice.message}</p>
            <button
              type="button"
              aria-label="Cerrar notificación"
              onClick={() => setNotice(null)}
              className="flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </MutationFeedbackContext.Provider>
  );
}

export function useMutationFeedback() {
  const context = useContext(MutationFeedbackContext);
  if (!context) throw new Error("useMutationFeedback debe usarse dentro de MutationFeedbackProvider.");
  return context;
}
