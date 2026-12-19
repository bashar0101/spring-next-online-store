"use client";

import { useState } from "react";
import { ApiError, errorMessage } from "@/lib/api";
import { useTemporaryState } from "@/lib/use-temporary-state";

const noErrors: Record<string, string> = {};

export function useSubmit(action: (form: Record<string, string>) => Promise<void>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useTemporaryState<string | undefined>(undefined);
  const [fieldErrors, setFieldErrors] = useTemporaryState(noErrors);

  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError(undefined);
    setFieldErrors(noErrors);
    try {
      await action(Object.fromEntries(new FormData(form)) as Record<string, string>);
      form.reset(); // the hidden page must not keep a password, and "Add product" should start empty next time
    } catch (e) {
      setError(errorMessage(e));
      if (e instanceof ApiError) setFieldErrors(e.fieldErrors);
    } finally {
      setPending(false);
    }
  }

  return { onSubmit, pending, error, fieldErrors };
}
