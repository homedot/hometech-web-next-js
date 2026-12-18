import { isEmail, isPhone } from "@/lib/utils";
import { personName } from "@/lib/validation";
import { validateCv } from "@/lib/careers";
import { fileToSheetFile, sendToSheet } from "@/lib/googleSheet";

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

  const nameError = personName(text("name"));
  if (nameError) return Response.json({ ok: false, error: nameError }, { status: 422 });

  if (!isEmail(text("email"))) {
    return Response.json({ ok: false, error: "Please enter a valid email" }, { status: 422 });
  }

  if (!isPhone(text("phone"))) {
    return Response.json(
      { ok: false, error: "Please enter a valid phone number with country code" },
      { status: 422 },
    );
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

  // Row goes to the "Careers" tab; the CV is saved to Google Drive and linked in the row
  const saved = await sendToSheet(
    {
      type: "career",
      reference,
      name: text("name"),
      email: text("email"),
      phone: text("phone"),
      location: text("location"),
      role: text("role"),
      experience: text("experience"),
      linkedin: link,
      message: text("message"),
      file: await fileToSheetFile(cv as File),
    },
    "careers",
  );
  if (!saved) {
    return Response.json(
      { ok: false, error: "Could not send your application. Please try again." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true, reference });
}
