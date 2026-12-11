import type { Enquiry } from "@/types";

type EnquiryResponse = { ok: true } | { ok: false; error: string };

export async function sendEnquiry(data: Enquiry): Promise<EnquiryResponse> {
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return (await res.json()) as EnquiryResponse;
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}
