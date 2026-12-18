import { isEmail, isPhone } from "@/lib/utils";
import { sendToSheet } from "@/lib/googleSheet";
import type { Enquiry } from "@/types";

const required: (keyof Enquiry)[] = ["name", "company", "phone", "email", "service"];

export async function POST(request: Request) {
  let body: Partial<Enquiry>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const missing = required.filter((key) => !body[key]?.toString().trim());
  if (missing.length) {
    return Response.json(
      { ok: false, error: `Please fill in: ${missing.join(", ")}` },
      { status: 422 },
    );
  }

  if (!isEmail(body.email!.toString().trim())) {
    return Response.json({ ok: false, error: "Please enter a valid email" }, { status: 422 });
  }

  if (!isPhone(body.phone!.toString().trim())) {
    return Response.json(
      { ok: false, error: "Please enter a valid phone number with country code" },
      { status: 422 },
    );
  }

  const enquiry = body as Enquiry;
  const saved = await sendToSheet(
    {
      type: "enquiry",
      name: enquiry.name.trim(),
      company: enquiry.company.trim(),
      phone: enquiry.phone.trim(),
      email: enquiry.email.trim(),
      service: enquiry.service?.trim() ?? "",
      message: enquiry.message?.trim() ?? "",
    },
    "contact",
  );
  if (!saved) {
    return Response.json(
      { ok: false, error: "Could not send your enquiry. Please try again or call us." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
