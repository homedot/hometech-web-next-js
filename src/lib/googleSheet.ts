// Sends a row (and optionally a file) to the Google Apps Script web app,
// which appends it to the Google Sheet and saves files to Google Drive.
// Needs GOOGLE_SHEET_WEBHOOK_URL and GOOGLE_SHEET_SECRET
// (.env.local locally, `wrangler secret put` on Cloudflare).

export type SheetFile = { name: string; type: string; base64: string };

type SheetPayload =
  | { type: "enquiry"; [field: string]: string }
  | { type: "career"; file?: SheetFile; [field: string]: string | SheetFile | undefined };

export async function sendToSheet(payload: SheetPayload, label: string): Promise<boolean> {
  const url = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  const secret = process.env.GOOGLE_SHEET_SECRET;
  if (!url || !secret) {
    console.error(`[${label}] Google Sheet webhook is not configured`);
    return false;
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...payload, secret }),
      redirect: "follow",
    });
    const raw = await res.text();
    let result: { ok?: boolean; error?: string } | null = null;
    try {
      result = JSON.parse(raw);
    } catch {
      // Apps Script returns an HTML page when the script itself crashes
    }
    if (!res.ok || !result?.ok) {
      const scriptError =
        result?.error ??
        raw
          .match(/(\w*Error|Exception): [^<]*/)?.[0]
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&amp;/g, "&") ??
        "non-JSON response";
      console.error(`[${label}] Google Sheet rejected the request`, res.status, scriptError);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[${label}] Google Sheet request failed`, err);
    return false;
  }
}

export async function fileToSheetFile(file: File): Promise<SheetFile> {
  const bytes = Buffer.from(await file.arrayBuffer());
  return {
    name: file.name,
    type: file.type || "application/octet-stream",
    base64: bytes.toString("base64"),
  };
}
