"use client";

import { useEnquiry } from "@/context/EnquiryContext";
import { ButtonLink } from "@/components/ui/Button";

const PARTNER_SERVICE = "Promotion / Collaboration / Affiliation";

/** Scrolls to the enquiry form and fills it in for a partnership request. */
export function BecomePartnerButton() {
  const { prefill } = useEnquiry();

  return (
    <ButtonLink
      href="/#contact"
      onClick={() =>
        prefill({
          service: PARTNER_SERVICE,
          message: "We'd like to explore a partnership / affiliation with Hometech.",
        })
      }
    >
      Become a Partner
    </ButtonLink>
  );
}
