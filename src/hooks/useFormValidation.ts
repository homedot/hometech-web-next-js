"use client";

import { useState } from "react";

/** Returns the warning for a value, or undefined when it is valid. */
export type Validator = (value: string, phoneCode?: string) => string | undefined;

/**
 * Inline form validation: a field is checked when the visitor leaves it, re-checked
 * live while they correct it, and every field is checked on submit.
 */
export function useFormValidation<N extends string>(validators: Record<N, Validator>) {
  const names = Object.keys(validators) as N[];
  const [errors, setErrors] = useState<Partial<Record<N, string>>>({});
  // Fields the visitor has left at least once; only these are checked while typing
  const [touched, setTouched] = useState<Set<N>>(new Set());
  const [shaking, setShaking] = useState<Set<N>>(new Set());

  const setError = (name: N, message: string | undefined) =>
    setErrors((prev) => (prev[name] === message ? prev : { ...prev, [name]: message }));

  const blur = (name: N, value: string, phoneCode?: string) => {
    setTouched((prev) => (prev.has(name) ? prev : new Set(prev).add(name)));
    setError(name, validators[name](value, phoneCode));
  };

  const input = (name: N, value: string, phoneCode?: string) => {
    if (touched.has(name)) setError(name, validators[name](value, phoneCode));
  };

  /** Checks every field; returns the names that failed, in form order, and shakes them. */
  const validateAll = (data: FormData) => {
    const phoneCode = String(data.get("phoneCountryCode") ?? "") || undefined;
    const found: Partial<Record<N, string>> = {};
    for (const name of names) found[name] = validators[name](String(data.get(name) ?? ""), phoneCode);
    const invalid = names.filter((name) => found[name]);
    setErrors(found);
    setTouched(new Set(names));
    setShaking(new Set(invalid));
    return invalid;
  };

  const endShake = (name: N) =>
    setShaking((prev) => {
      if (!prev.has(name)) return prev;
      const next = new Set(prev);
      next.delete(name);
      return next;
    });

  const reset = () => {
    setErrors({});
    setTouched(new Set());
    setShaking(new Set());
  };

  return { errors, shaking, blur, input, validateAll, endShake, reset };
}
