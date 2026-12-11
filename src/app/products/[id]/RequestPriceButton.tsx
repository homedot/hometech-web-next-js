"use client";

import { useEnquiry } from "@/context/EnquiryContext";
import { ButtonLink } from "@/components/ui/Button";

export function RequestPriceButton({ productName }: { productName: string }) {
  const { requestPrice } = useEnquiry();

  return (
    <ButtonLink href="/#contact" onClick={() => requestPrice(productName)}>
      Request Price
    </ButtonLink>
  );
}
