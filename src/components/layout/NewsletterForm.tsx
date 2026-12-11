"use client";

import { useState } from "react";
import { isEmail } from "@/lib/utils";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isEmail(email)) return;
    setJoined(true);
    setEmail("");
  };

  if (joined) {
    return (
      <p className="fade-up rounded border border-primary-30 bg-primary-20 px-3 py-2 text-body-sm text-warm-gold">
        You&apos;re on the list. Thanks!
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-gutter-xs">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Work email"
        aria-label="Work email"
        className="w-full rounded border border-primary-30 bg-primary-20 px-3 py-2 text-body-sm text-pure-white outline-none transition-colors placeholder:text-neutral-80 focus:border-warm-gold"
      />
      <button
        type="submit"
        className="shrink-0 rounded bg-warm-gold px-3 py-2 font-label text-label-sm text-deep-navy transition-colors hover:bg-secondary-70 active:scale-95"
      >
        Join
      </button>
    </form>
  );
}
