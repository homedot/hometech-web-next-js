"use client";

import { useState } from "react";
import { serviceOptions } from "@/constants/content";
import { useEnquiry } from "@/context/EnquiryContext";
import { useFormValidation } from "@/hooks/useFormValidation";
import { cn, stripSpaces, trimValue } from "@/lib/utils";
import { email, requiredText } from "@/lib/validation";
import { sendEnquiry } from "@/services/contact";
import { Icon } from "@/components/ui/Icon";
import { FieldError, invalidInputClass } from "@/components/ui/FieldError";
import { phoneError, PhoneInput, withCountryCode } from "@/components/ui/PhoneInput";

type Status = "idle" | "sending" | "sent" | "error";

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md text-deep-navy outline-none transition-all duration-200 placeholder:text-neutral-50 hover:border-neutral-80 focus:border-warm-gold focus:ring-4 focus:ring-warm-gold/15";

const fields = [
  { name: "name", label: "Name", type: "text", placeholder: "Your full name", autoComplete: "name" },
  { name: "company", label: "Company", type: "text", placeholder: "Builder / Developer firm", autoComplete: "organization" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "", autoComplete: "tel-national" },
  { name: "email", label: "Email", type: "email", placeholder: "name@company.com", autoComplete: "email" },
] as const;

type FieldName = (typeof fields)[number]["name"] | "service";
const fieldId = (name: FieldName) => `contact-${name}`;
const errorId = (name: FieldName) => `contact-${name}-error`;

const validators: Record<FieldName, (value: string, phoneCode?: string) => string | undefined> = {
  name: requiredText("Please enter your name."),
  company: requiredText("Please enter your company name."),
  phone: (value, phoneCode = "+91") => phoneError(phoneCode, value.replace(/\D/g, "")),
  email,
  service: requiredText("Please select a service."),
};

export function ContactForm() {
  const { draft, setDraft, highlightPending, clearHighlight } = useEnquiry();

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const { errors, shaking, blur: handleBlur, input: handleInput, validateAll, endShake, reset } =
    useFormValidation(validators);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = new FormData(form);

    // Check every field before sending
    const invalid = validateAll(raw);
    if (invalid.length) {
      document.getElementById(fieldId(invalid[0]))?.focus();
      return;
    }

    const data = withCountryCode(raw);
    setStatus("sending");
    setError("");

    const result = await sendEnquiry({
      name: String(data.get("name") ?? "").trim(),
      company: String(data.get("company") ?? "").trim(),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? "").trim(),
      service: draft.service,
      message: draft.message,
    });

    if (result.ok) {
      setStatus("sent");
      form.reset();
      reset();
      setDraft({ service: "", message: "" });
    } else {
      setStatus("error");
      setError(result.error);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
      {fields.map((field) => {
        const message = errors[field.name];
        return (
          <div
            key={field.name}
            onAnimationEnd={(e) => e.target === e.currentTarget && endShake(field.name)}
            className={cn("flex flex-col gap-gutter-xs", shaking.has(field.name) && "animate-shake")}
          >
            <label htmlFor={fieldId(field.name)} className="font-label text-label-md text-deep-navy">
              {field.label} <span className="text-error">*</span>
            </label>
            {field.type === "tel" ? (
              <PhoneInput
                id={fieldId(field.name)}
                name={field.name}
                required
                invalid={!!message}
                describedBy={errorId(field.name)}
                onBlur={(v) => handleBlur(field.name, v.number, v.code)}
                onInput={(v) => handleInput(field.name, v.number, v.code)}
                onCountryChange={(v) => handleInput(field.name, v.number, v.code)}
              />
            ) : (
              <input
                id={fieldId(field.name)}
                name={field.name}
                // Not type="email": browsers hide leading spaces from the code there, so they can't be removed
                type="text"
                {...(field.type === "email" && { inputMode: "email", autoCapitalize: "none", spellCheck: false })}
                required
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                aria-invalid={!!message || undefined}
                aria-describedby={message ? errorId(field.name) : undefined}
                onInput={(e) => {
                  if (field.type === "email") stripSpaces(e);
                  handleInput(field.name, e.currentTarget.value);
                }}
                onBlur={(e) => {
                  if (field.type !== "email") trimValue(e);
                  handleBlur(field.name, e.currentTarget.value);
                }}
                className={cn(inputClass, message && invalidInputClass)}
              />
            )}
            <FieldError id={errorId(field.name)} message={message} />
          </div>
        );
      })}

      <div
        onAnimationEnd={(e) => e.target === e.currentTarget && endShake("service")}
        className={cn("flex flex-col gap-gutter-xs sm:col-span-2", shaking.has("service") && "animate-shake")}
      >
        <label htmlFor={fieldId("service")} className="font-label text-label-md text-deep-navy">
          Service <span className="text-error">*</span>
        </label>
        <select
          id={fieldId("service")}
          name="service"
          required
          value={draft.service}
          aria-invalid={!!errors.service || undefined}
          aria-describedby={errors.service ? errorId("service") : undefined}
          onChange={(e) => {
            setDraft({ service: e.target.value });
            handleInput("service", e.target.value);
          }}
          onBlur={(e) => handleBlur("service", e.target.value)}
          className={cn(
            inputClass,
            // Placeholder look until a service is chosen; the options keep the normal colour
            !draft.service && "text-neutral-50 [&>option]:text-deep-navy",
            errors.service && invalidInputClass,
          )}
        >
          <option value="" disabled>
            Select a service
          </option>
          {serviceOptions.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <FieldError id={errorId("service")} message={errors.service} />
      </div>

      <label className="flex flex-col gap-gutter-xs sm:col-span-2">
        <span className="font-label text-label-md text-deep-navy">Message</span>
        <textarea
          name="message"
          rows={4}
          value={draft.message}
          onChange={(e) => setDraft({ message: e.target.value })}
          // After "Request Price", the pre-filled message glows so people see where their request went
          onAnimationEnd={clearHighlight}
          placeholder="Project volume, product categories, or campaign scope..."
          className={cn(inputClass, "resize-y", highlightPending && "animate-highlight")}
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
