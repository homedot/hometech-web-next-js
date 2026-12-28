"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/constants/site";
import {
  CV_ACCEPT,
  experienceOptions,
  formatBytes,
  GENERAL_APPLICATION,
  validateCv,
} from "@/lib/careers";
import { useFormValidation } from "@/hooks/useFormValidation";
import { cn, stripSpaces, trimValue } from "@/lib/utils";
import { email, optionalUrl, personName, requiredText } from "@/lib/validation";
import { submitApplication } from "@/services/careers";
import { Icon } from "@/components/ui/Icon";
import { FieldError, invalidInputClass } from "@/components/ui/FieldError";
import { phoneError, PhoneInput, withCountryCode } from "@/components/ui/PhoneInput";

type Status = "idle" | "sending" | "sent" | "error";

type ApplicationDialogProps = {
  role: string;
  roles: string[];
  onClose: () => void;
};

const inputClass =
  "w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md text-deep-navy outline-none transition-all duration-200 placeholder:text-neutral-50 hover:border-neutral-80 focus:border-warm-gold focus:ring-4 focus:ring-warm-gold/15";

const validators = {
  name: personName,
  email,
  phone: (value: string, phoneCode = "+91") => phoneError(phoneCode, value.replace(/\D/g, "")),
  role: requiredText("Please choose a position."),
  experience: requiredText("Please select your experience."),
  linkedin: optionalUrl,
  consent: requiredText("Please agree so we can review your application."),
};

type FieldName = keyof typeof validators;

// Order of the fields on screen, so the first problem gets the focus
const fieldOrder: (FieldName | "cv")[] = ["name", "email", "phone", "role", "experience", "linkedin", "cv", "consent"];

const fieldId = (name: string) => `application-${name}`;
const errorId = (name: string) => `application-${name}-error`;

export function ApplicationDialog({ role, roles, onClose }: ApplicationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [cv, setCv] = useState<File | null>(null);
  const [cvError, setCvError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [cvShake, setCvShake] = useState(false);
  const { errors, shaking, blur, input, validateAll, endShake } = useFormValidation(validators);

  // Props for a text box or select: error state, ids for screen readers, and the checks
  const control = (name: FieldName, opts: { noSpaces?: boolean; trim?: boolean } = {}) => ({
    id: fieldId(name),
    name,
    "aria-invalid": !!errors[name] || undefined,
    "aria-describedby": errors[name] ? errorId(name) : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      if (opts.noSpaces) stripSpaces(e);
      input(name, e.currentTarget.value);
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
      if (opts.trim) trimValue(e);
      blur(name, e.currentTarget.value);
    },
    className: cn(inputClass, errors[name] && invalidInputClass),
  });

  const fieldProps = (name: FieldName) => ({
    id: fieldId(name),
    error: errors[name],
    shaking: shaking.has(name),
    onShakeEnd: () => endShake(name),
  });

  // Native <dialog> gives us focus trapping, Esc to close and a backdrop for free
  // Don't call dialog.close() in the cleanup: it fires a "close" event, which runs
  // onClose and unmounts the form. React's dev mode runs effects twice, so the form
  // would vanish right after opening. Removing the element ends the modal anyway.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const pickFile = (file: File | null) => {
    const message = file ? validateCv(file) : null;
    setCvError(message ?? "");
    setCv(file && !message ? file : null);
    // Keep the input's own file list in step, so the form submits what's shown
    if (fileRef.current) {
      const transfer = new DataTransfer();
      if (file && !message) transfer.items.add(file);
      fileRef.current.files = transfer.files;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const raw = new FormData(e.currentTarget);

    // Check every field (and the CV) before sending
    const invalid: string[] = validateAll(raw);
    const cvMessage = validateCv(cv);
    if (cvMessage) {
      setCvError(cvMessage);
      setCvShake(true);
      invalid.push("cv");
    }
    const first = fieldOrder.find((name) => invalid.includes(name));
    if (first) {
      document.getElementById(fieldId(first))?.focus();
      return;
    }

    setStatus("sending");
    setError("");

    const result = await submitApplication(withCountryCode(raw));

    if (result.ok) {
      setReference(result.reference);
      setStatus("sent");
    } else {
      setStatus("error");
      setError(result.error);
    }
  };

  const roleOptions = [...roles, GENERAL_APPLICATION];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        // Clicking the backdrop (the dialog element itself) closes it
        if (e.target === e.currentTarget && status !== "sending") dialogRef.current?.close();
      }}
      aria-labelledby="application-title"
      className="fade-up m-auto max-h-[92dvh] w-[min(640px,calc(100vw-2rem))] overflow-y-auto rounded-lg bg-light-surface p-0 text-deep-navy shadow-[0_24px_80px_rgba(11,31,58,0.35)] backdrop:bg-deep-navy/70 backdrop:backdrop-blur-sm"
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-gutter-md border-b border-light-outline-variant bg-light-surface px-gutter-lg py-gutter-md">
        <div>
          <p className="font-label text-label-sm uppercase tracking-wider text-secondary-40">
            {status === "sent" ? "Application sent" : "Apply for"}
          </p>
          <h2 id="application-title" className="font-headline text-title-lg text-deep-navy">
            {role}
          </h2>
        </div>
        <button
          type="button"
          aria-label="Close"
          disabled={status === "sending"}
          onClick={() => dialogRef.current?.close()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-deep-navy transition-colors hover:bg-light-surface-container disabled:opacity-40"
        >
          <Icon name="close" />
        </button>
      </div>

      {status === "sent" ? (
        <div role="status" className="flex flex-col items-center gap-gutter-md px-gutter-lg py-gutter-xl text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
            <Icon name="check_circle" filled className="text-[40px]" />
          </span>
          <h3 className="font-headline text-headline-sm text-deep-navy">Thank you for applying</h3>
          <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
            Our hiring team reviews every application and will reach out within 5 working days if your
            profile is a match.
          </p>
          <p className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-label text-label-md">
            Reference: <span className="tabular-nums text-secondary-40">{reference}</span>
          </p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="mt-gutter-sm rounded bg-deep-navy px-gutter-xl py-3 font-label text-label-lg text-pure-white transition-colors hover:bg-primary-20"
          >
            Done
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="grid grid-cols-1 gap-gutter-md px-gutter-lg py-gutter-lg sm:grid-cols-2">
          {/* Spam trap: hidden from people, filled in by bots */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

          <Field label="Full name" required {...fieldProps("name")}>
            <input {...control("name", { trim: true })} required autoComplete="name" placeholder="Your full name" />
          </Field>
          <Field label="Email" required {...fieldProps("email")}>
            <input {...control("email", { noSpaces: true })} type="text" inputMode="email" autoCapitalize="none" spellCheck={false} required autoComplete="email" placeholder="you@example.com" />
          </Field>
          <Field label="Phone" required {...fieldProps("phone")}>
            <PhoneInput
              id={fieldId("phone")}
              name="phone"
              required
              invalid={!!errors.phone}
              describedBy={errorId("phone")}
              onBlur={(v) => blur("phone", v.number, v.code)}
              onInput={(v) => input("phone", v.number, v.code)}
              onCountryChange={(v) => input("phone", v.number, v.code)}
            />
          </Field>
          <Field label="Current location" id={fieldId("location")}>
            <input
              id={fieldId("location")}
              name="location"
              autoComplete="address-level2"
              onBlur={trimValue}
              placeholder="e.g. Kochi"
              className={inputClass}
            />
          </Field>
          <Field label="Position" required {...fieldProps("role")}>
            <select {...control("role")} required defaultValue={role}>
              {roleOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field label="Experience" required {...fieldProps("experience")}>
            <select {...control("experience")} required defaultValue="">
              <option value="" disabled>
                Select…
              </option>
              {experienceOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field label="LinkedIn or portfolio" className="sm:col-span-2" {...fieldProps("linkedin")}>
            <input {...control("linkedin", { noSpaces: true })} type="text" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="https://linkedin.com/in/…" />
          </Field>

          {/* CV upload with drag & drop */}
          <div
            onAnimationEnd={(e) => e.target === e.currentTarget && setCvShake(false)}
            className={cn("flex flex-col gap-gutter-xs sm:col-span-2", cvShake && "animate-shake")}
          >
            <span className="font-label text-label-md text-deep-navy">
              CV / Résumé <span className="text-error">*</span>
            </span>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pickFile(e.dataTransfer.files[0] ?? null);
              }}
              className={cn(
                "flex cursor-pointer items-center gap-gutter-md rounded border-2 border-dashed px-gutter-md py-gutter-md transition-colors focus-within:border-warm-gold",
                dragging
                  ? "border-warm-gold bg-warm-gold/10"
                  : cvError
                    ? "border-error/60 bg-error/5"
                    : "border-light-outline-variant hover:border-warm-gold/70 hover:bg-light-surface-container-low",
              )}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep-navy text-warm-gold">
                <Icon name={cv ? "description" : "upload_file"} />
              </span>
              <span className="min-w-0 flex-1">
                {cv ? (
                  <>
                    <span className="block truncate font-label text-label-md text-deep-navy">{cv.name}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {formatBytes(cv.size)} · click to replace
                    </span>
                  </>
                ) : (
                  <>
                    <span className="block font-label text-label-md text-deep-navy">
                      Drop your CV here or <span className="text-secondary-40 underline">browse</span>
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">PDF, DOC or DOCX · max 5 MB</span>
                  </>
                )}
              </span>
              <input
                ref={fileRef}
                id={fieldId("cv")}
                aria-invalid={!!cvError || undefined}
                aria-describedby={cvError ? errorId("cv") : undefined}
                name="cv"
                type="file"
                accept={CV_ACCEPT}
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
            <FieldError id={errorId("cv")} message={cvError || undefined} />
          </div>

          <Field label="Why do you want to join Hometech?" className="sm:col-span-2" id={fieldId("message")}>
            <textarea
              id={fieldId("message")}
              onBlur={trimValue}
              name="message"
              rows={4}
              maxLength={1500}
              placeholder="A few lines about you, your experience and what you're looking for…"
              className={cn(inputClass, "resize-y")}
            />
          </Field>

          <div
            onAnimationEnd={(e) => e.target === e.currentTarget && endShake("consent")}
            className={cn("flex flex-col sm:col-span-2", shaking.has("consent") && "animate-shake")}
          >
            <label className="flex items-start gap-gutter-sm">
              <input
                id={fieldId("consent")}
                name="consent"
                type="checkbox"
                required
                aria-invalid={!!errors.consent || undefined}
                aria-describedby={errors.consent ? errorId("consent") : undefined}
                onChange={(e) => blur("consent", e.currentTarget.checked ? "on" : "")}
                className="mt-1 h-4 w-4 shrink-0 accent-warm-gold"
              />
              <span className="font-body text-body-sm text-light-on-surface-variant">
                I agree to {siteConfig.shortName} storing my details and CV to assess my application.
              </span>
            </label>
            <FieldError id={errorId("consent")} message={errors.consent} />
          </div>

          <div className="flex flex-col gap-gutter-sm sm:col-span-2">
            <button
              type="submit"
              disabled={status === "sending"}
              className="flex w-full items-center justify-center gap-gutter-sm rounded bg-warm-gold py-3.5 font-label text-label-lg text-deep-navy transition-all duration-200 hover:bg-secondary-70 hover:shadow-[0_10px_24px_rgba(201,162,77,0.35)] active:scale-[0.99] disabled:cursor-wait disabled:opacity-80"
            >
              {status === "sending" ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-deep-navy border-t-transparent" />
                  Submitting…
                </>
              ) : (
                <>
                  Submit application
                  <Icon name="send" className="text-body-md" />
                </>
              )}
            </button>

            {status === "error" && (
              <p role="alert" className="fade-up text-center font-body text-body-sm text-error">
                {error}
              </p>
            )}

            <p className="text-center font-body text-body-sm text-light-on-surface-variant">
              Prefer email?{" "}
              <a
                href={`mailto:${siteConfig.careersEmail}?subject=${encodeURIComponent(`Application: ${role}`)}`}
                className="font-label text-secondary-40 underline-offset-4 hover:underline"
              >
                Send your CV to {siteConfig.careersEmail}
              </a>
            </p>
          </div>
        </form>
      )}
    </dialog>
  );
}

function Field({
  id,
  label,
  required,
  error,
  shaking,
  onShakeEnd,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  shaking?: boolean;
  onShakeEnd?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      onAnimationEnd={(e) => e.target === e.currentTarget && onShakeEnd?.()}
      className={cn("flex flex-col gap-gutter-xs", shaking && "animate-shake", className)}
    >
      <label htmlFor={id} className="font-label text-label-md text-deep-navy">
        {label}
        {required && <span className="text-error"> *</span>}
      </label>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
