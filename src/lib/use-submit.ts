"use client";

import { useState } from "react";
import { ApiError } from "./api";

/** Busy, form-level and per-field error state for one submit action. */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    setFields({});
    try {
      await action();
    } catch (err) {
      const known = err instanceof ApiError;
      const byField = known ? err.fields : {};
      setFields(byField);
      if (!Object.keys(byField).length) setError(known ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, fields, submit };
}
