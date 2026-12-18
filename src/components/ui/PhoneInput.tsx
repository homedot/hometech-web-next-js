"use client";

import { AE, AU, BH, GB, IN, KW, MY, OM, QA, SA, SG, US } from "country-flag-icons/react/3x2";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

type Country = {
  iso: string;
  name: string;
  code: string;
  pattern: string;
  placeholder: string;
  Flag: typeof IN;
};

/** India first (default), then the markets the business serves most. */
export const countries: Country[] = [
  { iso: "IN", name: "India", code: "+91", pattern: "[6-9][0-9]{9}", placeholder: "98765 43210", Flag: IN },
  { iso: "AE", name: "United Arab Emirates", code: "+971", pattern: "[0-9]{8,9}", placeholder: "50 123 4567", Flag: AE },
  { iso: "SA", name: "Saudi Arabia", code: "+966", pattern: "[0-9]{9}", placeholder: "51 234 5678", Flag: SA },
  { iso: "QA", name: "Qatar", code: "+974", pattern: "[0-9]{8}", placeholder: "3312 3456", Flag: QA },
  { iso: "OM", name: "Oman", code: "+968", pattern: "[0-9]{8}", placeholder: "9212 3456", Flag: OM },
  { iso: "KW", name: "Kuwait", code: "+965", pattern: "[0-9]{8}", placeholder: "5001 2345", Flag: KW },
  { iso: "BH", name: "Bahrain", code: "+973", pattern: "[0-9]{8}", placeholder: "3600 1234", Flag: BH },
  { iso: "US", name: "United States / Canada", code: "+1", pattern: "[0-9]{10}", placeholder: "201 555 0123", Flag: US },
  { iso: "GB", name: "United Kingdom", code: "+44", pattern: "[0-9]{9,10}", placeholder: "7400 123456", Flag: GB },
  { iso: "AU", name: "Australia", code: "+61", pattern: "[0-9]{9}", placeholder: "412 345 678", Flag: AU },
  { iso: "SG", name: "Singapore", code: "+65", pattern: "[0-9]{8}", placeholder: "8123 4567", Flag: SG },
  { iso: "MY", name: "Malaysia", code: "+60", pattern: "[0-9]{9,10}", placeholder: "12 345 6789", Flag: MY },
];

const codeField = (name: string) => `${name}CountryCode`;

/**
 * Merges the country code into the phone value of a submitted form, so
 * "+91" + "9876543210" is sent as "+91 9876543210" under `name`.
 */
export function withCountryCode(data: FormData, name = "phone") {
  const code = String(data.get(codeField(name)) ?? countries[0].code);
  const number = String(data.get(name) ?? "").replace(/\D/g, "");
  data.set(name, number ? `${code} ${number}` : "");
  data.delete(codeField(name));
  return data;
}

/** Warning text for a phone number, or undefined when it is valid. `number` is digits only. */
export function phoneError(code: string, number: string) {
  const country = countries.find((c) => c.code === code) ?? countries[0];
  if (!number) return "Please enter your mobile number.";
  if (new RegExp(`^(?:${country.pattern})$`).test(number)) return undefined;
  if (country.iso === "IN") return "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";
  const [, min, max] = country.pattern.match(/\{(\d+)(?:,(\d+))?\}/) ?? [];
  const length = max ? `${min}–${max}` : min;
  return `Enter a valid ${length}-digit ${country.name} number.`;
}

export type PhoneValue = { code: string; number: string };

function matches(country: Country, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const digits = q.replace(/\D/g, "");
  return (
    country.name.toLowerCase().includes(q) ||
    country.iso.toLowerCase() === q ||
    (digits !== "" && country.code.slice(1).startsWith(digits))
  );
}

type PhoneInputProps = {
  /** id of the number box, for a <label htmlFor> */
  id?: string;
  name?: string;
  required?: boolean;
  className?: string;
  /** Shows the field in its error state */
  invalid?: boolean;
  /** id of the warning message, for aria-describedby */
  describedBy?: string;
  /** Leaving the number box (not counting a move into the country picker) */
  onBlur?: (value: PhoneValue) => void;
  /** Every change to the number */
  onInput?: (value: PhoneValue) => void;
  onCountryChange?: (value: PhoneValue) => void;
};

/** Phone field with a searchable, flagged country code picker in front of the number. */
export function PhoneInput({
  id: inputId,
  name = "phone",
  required,
  className,
  invalid,
  describedBy,
  onBlur,
  onInput,
  onCountryChange,
}: PhoneInputProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [country, setCountry] = useState(countries[0]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => countries.filter((c) => matches(c, query)), [query]);

  // form.reset() should bring the picker back to India
  useEffect(() => {
    const form = numberRef.current?.form;
    if (!form) return;
    const onReset = () => setCountry(countries[0]);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  // Close when clicking anywhere outside the field
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Keep the highlighted option in view while using the arrow keys
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const openList = () => {
    setQuery("");
    setActiveIndex(Math.max(0, countries.indexOf(country)));
    setOpen(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  };

  const close = (focusTrigger = false) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const select = (next: Country) => {
    setCountry(next);
    if (next !== country) onCountryChange?.({ code: next.code, number: numberRef.current?.value ?? "" });
    setOpen(false);
    requestAnimationFrame(() => numberRef.current?.focus());
  };

  const handleTriggerKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openList();
    }
  };

  const handleSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, results.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Enter":
        e.preventDefault(); // don't submit the form
        if (results[activeIndex]) select(results[activeIndex]);
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation(); // don't close a surrounding <dialog>
        close(true);
        break;
      case "Tab":
        close();
        break;
    }
  };

  // Digits only; a pasted "+91 98765 43210" loses its own country code
  const handleInput = (e: React.FormEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    let digits = input.value.replace(/\D/g, "");
    const codeDigits = country.code.slice(1);
    if (input.value.trim().startsWith("+") && digits.startsWith(codeDigits)) {
      digits = digits.slice(codeDigits.length);
    }
    if (input.value !== digits) input.value = digits;
    onInput?.({ code: country.code, number: digits });
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (rootRef.current?.contains(e.relatedTarget as Node | null)) return;
    onBlur?.({ code: country.code, number: e.currentTarget.value });
  };

  const listId = `${id}-countries`;
  const optionId = (iso: string) => `${id}-${iso}`;

  return (
    <div
      ref={rootRef}
      className={cn("relative w-full", className)}
      // Inside a <label>, a click on the country list would otherwise also "click" the label's control
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("input, button")) e.preventDefault();
      }}
    >
      <div
        className={cn(
          "flex w-full items-stretch rounded border bg-light-surface transition-all duration-200 focus-within:ring-4",
          invalid
            ? "border-error focus-within:border-error focus-within:ring-error/15"
            : "border-light-outline-variant hover:border-neutral-80 focus-within:border-warm-gold focus-within:ring-warm-gold/15",
        )}
      >
        <input type="hidden" name={codeField(name)} value={country.code} />
        <button
          ref={triggerRef}
          type="button"
          aria-label={`Country code: ${country.name} ${country.code}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => (open ? close() : openList())}
          onKeyDown={handleTriggerKey}
          className="flex shrink-0 items-center gap-1.5 rounded-l border-r border-light-outline-variant py-2.5 pl-3 pr-2 font-label text-body-md tabular-nums text-deep-navy outline-none transition-colors hover:bg-light-surface-container-low focus-visible:bg-light-surface-container-low"
        >
          <country.Flag aria-hidden="true" className="h-3.5 w-5 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(11,31,58,0.12)]" />
          <span>{country.code}</span>
          <Icon
            name="expand_more"
            className={cn(
              "text-body-md text-light-on-surface-variant transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>
        <input
          ref={numberRef}
          id={inputId ?? `${id}-number`}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? describedBy : undefined}
          pattern={country.pattern}
          title={`Enter a valid ${country.name} mobile number without the country code`}
          placeholder={country.placeholder}
          onInput={handleInput}
          onBlur={handleBlur}
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-body-md tabular-nums text-deep-navy outline-none placeholder:text-neutral-50"
        />
      </div>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-1.5 w-full min-w-[16rem] max-w-sm overflow-hidden rounded-md border border-light-outline-variant bg-pure-white shadow-[0_14px_40px_rgba(11,31,58,0.16)]">
          <div className="flex items-center gap-2 border-b border-light-outline-variant px-3">
            <Icon name="search" className="text-body-md text-light-on-surface-variant" />
            <input
              ref={searchRef}
              type="text"
              role="combobox"
              aria-label="Search country or code"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={results[activeIndex] ? optionId(results[activeIndex].iso) : undefined}
              aria-autocomplete="list"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleSearchKey}
              placeholder="Search country or code"
              className="w-full bg-transparent py-2.5 text-body-sm text-deep-navy outline-none placeholder:text-neutral-50"
            />
          </div>

          <ul ref={listRef} id={listId} role="listbox" aria-label="Countries" className="max-h-60 overflow-y-auto py-1">
            {results.map((c, i) => {
              const selected = c.iso === country.iso;
              return (
                <li
                  key={c.iso}
                  id={optionId(c.iso)}
                  data-index={i}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setActiveIndex(i)}
                  onPointerDown={(e) => e.preventDefault()} // keep focus in the search box
                  onClick={() => select(c)}
                  className={cn(
                    "flex cursor-pointer items-center gap-gutter-sm px-3 py-2 text-body-sm text-deep-navy",
                    i === activeIndex && "bg-light-surface-container-low",
                    selected && "font-medium",
                  )}
                >
                  <c.Flag aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(11,31,58,0.12)]" />
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="tabular-nums text-light-on-surface-variant">{c.code}</span>
                  {selected && <Icon name="check" className="text-body-md text-secondary-40" />}
                </li>
              );
            })}
            {results.length === 0 && (
              <li className="px-3 py-3 text-center text-body-sm text-light-on-surface-variant">No matching country</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
