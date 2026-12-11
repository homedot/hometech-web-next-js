import { isEmail } from "@/lib/utils";
import { validateCv } from "@/lib/careers";

const required = ["name", "email", "phone", "role", "experience"] as const;

const labels: Record<(typeof required)[number], string> = {
  name: "full name",
  email: "email",
  phone: "phone",
  role: "position",
  experience: "experience",
};

export async function POST(request: Request) {
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const text = (key: string) => String(data.get(key) ?? "").trim();

  // Hidden field that people never see; bots tend to fill it
  if (text("website")) return Response.json({ ok: true, reference: "HCS-000000" });

  const missing = required.filter((key) => !text(key));
  if (missing.length) {
    return Response.json(
      { ok: false, error: `Please fill in: ${missing.map((k) => labels[k]).join(", ")}` },
      { status: 422 },
    );
  }

  if (!isEmail(text("email"))) {
    return Response.json({ ok: false, error: "Please enter a valid email" }, { status: 422 });
  }

  const link = text("linkedin");
  if (link && !/^https?:\/\/\S+$/i.test(link)) {
    return Response.json(
      { ok: false, error: "Profile link must start with http:// or https://" },
      { status: 422 },
    );
  }

  if (text("consent") !== "on") {
    return Response.json(
      { ok: false, error: "Please agree to us storing your details" },
      { status: 422 },
    );
  }

  const cv = data.get("cv");
  const cvError = validateCv(cv instanceof File ? cv : null);
  if (cvError) return Response.json({ ok: false, error: cvError }, { status: 422 });

  const reference = `HCS-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  // TODO: send to HR (email provider / ATS) with the CV attached — keys go in .env.local.
  // Until then the application is only logged and the CV is discarded.
  console.log("[careers] application", reference, "for", text("role"));

  return Response.json({ ok: true, reference });
}
