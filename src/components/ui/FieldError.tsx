"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

/** Red border + ring for a text box with an error; add after its normal classes */
export const invalidInputClass = "border-error! hover:border-error focus:border-error! focus:ring-error/15!";

type FieldErrorProps = {
  /** id for the field's aria-describedby */
  id: string;
  message?: string;
};

/** Warning under a form field that slides open when there is a message and closes when it is fixed. */
export function FieldError({ id, message }: FieldErrorProps) {
  // Keep the last message on screen while the box closes, so the text doesn't vanish mid-animation
  const [shown, setShown] = useState(message);
  if (message && message !== shown) setShown(message);

  return (
    <div
      aria-live="polite"
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-smooth",
        message ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <p
          id={id}
          className={cn(
            "flex items-start gap-1 pt-1 font-body text-body-sm text-error transition-transform duration-300 ease-smooth",
            message ? "translate-y-0" : "-translate-y-1",
          )}
        >
          <Icon name="error" filled className="mt-px shrink-0 text-body-md" />
          <span>{message ?? shown}</span>
        </p>
      </div>
    </div>
  );
}
