type ApplicationResponse = { ok: true; reference: string } | { ok: false; error: string };

export async function submitApplication(data: FormData): Promise<ApplicationResponse> {
  try {
    // No Content-Type header: the browser sets the multipart boundary itself
    const res = await fetch("/api/careers", { method: "POST", body: data });
    return (await res.json()) as ApplicationResponse;
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}
