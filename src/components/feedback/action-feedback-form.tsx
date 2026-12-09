"use client";

import { useRef, useState, useTransition, type ComponentProps, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutationFeedback } from "@/components/feedback/mutation-feedback";

type FormAction = (formData: FormData) => Promise<unknown>;

interface ActionFeedbackFormProps extends Omit<ComponentProps<"form">, "action" | "onSubmit"> {
  action: FormAction;
  successMessage: string;
  errorMessage: string;
  resetOnSuccess?: boolean;
}

export function ActionFeedbackForm({
  action,
  successMessage,
  errorMessage,
  resetOnSuccess = false,
  children,
  ...formProps
}: ActionFeedbackFormProps) {
  const router = useRouter();
  const { notify } = useMutationFeedback();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const submitting = useRef(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    submitting.current = true;
    setIsSubmitting(true);
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(() => {
      void (async () => {
        try {
          const result = await action(formData);
          if (resetOnSuccess) form.reset();
          notify("success", successMessage);
          if (result && typeof result === "object" && "redirectTo" in result && typeof result.redirectTo === "string") {
            router.push(result.redirectTo);
          }
        } catch {
          notify("error", errorMessage);
        } finally {
          submitting.current = false;
          setIsSubmitting(false);
        }
      })();
    });
  }

  const disabled = isSubmitting || isPending;

  return (
    <form {...formProps} onSubmit={handleSubmit} aria-busy={disabled}>
      <fieldset disabled={disabled} className="contents">
        {children}
      </fieldset>
    </form>
  );
}
