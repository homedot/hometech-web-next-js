"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { serviceOptions } from "@/constants/content";

type EnquiryDraft = {
  service: string;
  message: string;
};

type EnquiryContextValue = {
  draft: EnquiryDraft;
  setDraft: (draft: Partial<EnquiryDraft>) => void;
  requestPrice: (productName: string) => void;
  /** Pre-fill the contact form from any button, e.g. "Request a Digital Audit" */
  prefill: (draft: EnquiryDraft) => void;
  /** True right after a "Request Price" click, until the contact form has shown it */
  highlightPending: boolean;
  clearHighlight: () => void;
};

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

// No service picked up front: the form shows "Select a service" until the visitor chooses
const initialDraft: EnquiryDraft = { service: "", message: "" };

/**
 * Lets any "Request Price" button pre-fill the contact form,
 * no matter where on the page (or which page) it lives.
 */
export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraftState] = useState(initialDraft);
  const [highlightPending, setHighlightPending] = useState(false);
  const clearHighlight = useCallback(() => setHighlightPending(false), []);

  const setDraft = useCallback((next: Partial<EnquiryDraft>) => {
    setDraftState((prev) => ({ ...prev, ...next }));
  }, []);

  const prefill = useCallback(
    (next: EnquiryDraft) => {
      setDraft(next);
      setHighlightPending(true);
    },
    [setDraft],
  );

  const requestPrice = useCallback(
    (productName: string) =>
      prefill({
        service: serviceOptions[0],
        message: `Requesting B2B wholesale pricing for ${productName}.`,
      }),
    [prefill],
  );

  const value = useMemo(
    () => ({ draft, setDraft, requestPrice, prefill, highlightPending, clearHighlight }),
    [draft, setDraft, requestPrice, prefill, highlightPending, clearHighlight],
  );

  return <EnquiryContext value={value}>{children}</EnquiryContext>;
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside <EnquiryProvider>");
  return ctx;
}
