"use client";

import { useState } from "react";
import { serviceOptions } from "@/constants/content";
import { useEnquiry } from "@/context/EnquiryContext";
import { cn } from "@/lib/utils";
import { sendEnquiry } from "@/services/contact";
import { Icon } from "@/components/ui/Icon";

type Status = "idle" | "sending" | "sent" | "error";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md text-deep-navy outline-none transition-all duration-200 placeholder:text-neutral-50 hover:border-neutral-80 focus:border-warm-gold focus:ring-4 focus:ring-warm-gold/15";

const fields = [
  { name: "name", label: "Name", type: "text", placeholder: "Your full name" },
  { name: "company", label: "Company", type: "text", placeholder: "Builder / Developer firm" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "+91 98765 43210" },
  { name: "email", label: "Email", type: "email", placeholder: "name@company.com" },
] as const;

export function ContactForm() {
  const { draft, setDraft } = useEnquiry();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    setError("");

    const result = await sendEnquiry({
      name: String(data.get("name") ?? ""),
      company: String(data.get("company") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      service: draft.service,
      message: draft.message,
    });

    if (result.ok) {
      setStatus("sent");
      form.reset();
      setDraft({ message: "" });
    } else {
      setStatus("error");
      setError(result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
      {fields.map((field) => (
        <label key={field.name} className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-deep-navy">{field.label}</span>
          <input
            name={field.name}
            type={field.type}
            required
            placeholder={field.placeholder}
            className={inputClass}
          />
        </label>
      ))}

      <label className="flex flex-col gap-gutter-xs sm:col-span-2">
        <span className="font-label text-label-md text-deep-navy">Service</span>
        <select
          name="service"
          value={draft.service}
          onChange={(e) => setDraft({ service: e.target.value })}
          className={inputClass}
        >
          {serviceOptions.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-gutter-xs sm:col-span-2">
        <span className="font-label text-label-md text-deep-navy">Message</span>
        <textarea
          name="message"
          rows={4}
          value={draft.message}
          onChange={(e) => setDraft({ message: e.target.value })}
          placeholder="Project volume, product categories, or campaign scope..."
          className={cn(inputClass, "resize-y")}
        />
      </label>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className="relative flex w-full items-center justify-center gap-gutter-sm overflow-hidden rounded bg-warm-gold py-3.5 font-label text-label-lg text-deep-navy transition-all duration-200 hover:bg-secondary-70 hover:shadow-[0_10px_24px_rgba(201,162,77,0.35)] active:scale-[0.99] disabled:cursor-wait disabled:opacity-80"
        >
          {status === "sending" ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-deep-navy border-t-transparent" />
              Sending…
            </>
          ) : (
            "Submit Enquiry"
          )}
        </button>

        {status === "sent" && (
          <p
            role="status"
            className="fade-up mt-gutter-sm flex items-center justify-center gap-1.5 text-center font-body text-body-sm text-success"
          >
            <Icon name="check_circle" filled />
            Enquiry received. A Hometech B2B specialist will contact you shortly.
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="fade-up mt-gutter-sm text-center font-body text-body-sm text-error">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
