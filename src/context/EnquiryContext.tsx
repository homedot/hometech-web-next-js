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
};

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

const initialDraft: EnquiryDraft = { service: serviceOptions[0], message: "" };

/**
 * Lets any "Request Price" button pre-fill the contact form,
 * no matter where on the page (or which page) it lives.
 */
export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraftState] = useState(initialDraft);

  const setDraft = useCallback((next: Partial<EnquiryDraft>) => {
    setDraftState((prev) => ({ ...prev, ...next }));
  }, []);

  const requestPrice = useCallback(
    (productName: string) => {
      setDraft({
        service: serviceOptions[0],
        message: `Requesting B2B wholesale pricing for ${productName}.`,
      });
    },
    [setDraft],
  );

  const value = useMemo(() => ({ draft, setDraft, requestPrice }), [draft, setDraft, requestPrice]);

  return <EnquiryContext value={value}>{children}</EnquiryContext>;
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside <EnquiryProvider>");
  return ctx;
}
