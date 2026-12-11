import { isEmail } from "@/lib/utils";
import type { Enquiry } from "@/types";

const required: (keyof Enquiry)[] = ["name", "company", "phone", "email"];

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

  if (!isEmail(body.email!)) {
    return Response.json({ ok: false, error: "Please enter a valid email" }, { status: 422 });
  }

  // TODO: forward to CRM / email provider (keys go in .env.local)
  console.log("[contact] new enquiry from", body.company);

  return Response.json({ ok: true });
}
