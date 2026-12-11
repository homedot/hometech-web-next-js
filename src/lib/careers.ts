// Rules shared by the application form (client) and /api/careers (server)

export const MAX_CV_BYTES = 5 * 1024 * 1024; // 5 MB

export const CV_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
};

export const CV_ACCEPT = ".pdf,.doc,.docx";

export const GENERAL_APPLICATION = "General application";

export const experienceOptions = [
  "Fresher / Student",
  "Less than 1 year",
  "1 – 3 years",
  "3 – 5 years",
  "5 – 10 years",
  "10+ years",
];

/** Returns an error message, or null when the file is acceptable. */
export function validateCv(file: { size: number; type: string; name: string } | null) {
  if (!file || file.size === 0) return "Please attach your CV";
  const ext = file.name.split(".").pop()?.toLowerCase();
  const typeOk = file.type in CV_TYPES || ["pdf", "doc", "docx"].includes(ext ?? "");
  if (!typeOk) return "CV must be a PDF, DOC or DOCX file";
  if (file.size > MAX_CV_BYTES) return "CV must be 5 MB or smaller";
  return null;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
