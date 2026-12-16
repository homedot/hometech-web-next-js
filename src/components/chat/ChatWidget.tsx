"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  UPLOAD_CV,
  initialChatState,
  respond,
  welcomeMessages,
  whatsappLink,
  type Application,
  type BotMessage,
  type ChatChip,
  type ChatMessage,
  type ChatState,
} from "@/lib/chatbot";
import { cn } from "@/lib/utils";
import { CV_ACCEPT, formatBytes, validateCv } from "@/lib/careers";
import { submitApplication } from "@/services/careers";
import { sendEnquiry } from "@/services/contact";
import { Icon } from "@/components/ui/Icon";
import { BotAvatar, ChatMessageView, TypingIndicator } from "./ChatMessageView";

const TEASER_KEY = "hcs-chat-teaser-seen";
const TEASER_DELAY = 8000;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const newId = () => Math.random().toString(36).slice(2, 10);
/** Longer replies "type" a little longer, within limits */
const typingTime = (text: string) => Math.min(1400, 450 + text.length * 6);

/**
 * The conversation lives in memory only: nothing is saved in the browser,
 * and closing the chat clears it, so every visit starts fresh.
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatState, setChatState] = useState<ChatState>(initialChatState);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [teaser, setTeaser] = useState(false);

  const stateRef = useRef<ChatState>(initialChatState);
  /** Bumped on every reset, so replies still "typing" from a closed chat are dropped */
  const conversationRef = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /** The CV chosen during a job application; only the file name goes into the chat state */
  const cvRef = useRef<File | null>(null);
  /** Last application that failed to send, for "Send again" */
  const failedApplicationRef = useRef<Application | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const updateChatState = (next: ChatState) => {
    stateRef.current = next;
    setChatState(next);
  };

  // A gentle greeting bubble, once per visit
  useEffect(() => {
    if (messages.length > 0 || sessionStorage.getItem(TEASER_KEY)) return;
    const t = setTimeout(() => {
      if (!openRef.current) setTeaser(true);
    }, TEASER_DELAY);
    return () => clearTimeout(t);
  }, [messages.length]);

  const dismissTeaser = () => {
    setTeaser(false);
    sessionStorage.setItem(TEASER_KEY, "1");
  };

  const append = useCallback((msg: Omit<ChatMessage, "id" | "time">) => {
    setMessages((prev) => [...prev, { ...msg, id: newId(), time: Date.now() }]);
  }, []);

  /** Shows replies one by one. Returns false if the chat was closed or restarted meanwhile. */
  const botSay = useCallback(
    async (replies: BotMessage[]) => {
      const conversation = conversationRef.current;
      for (const reply of replies) {
        setTyping(true);
        await wait(typingTime(reply.text));
        if (conversation !== conversationRef.current) return false;
        setTyping(false);
        append({ ...reply, from: "bot" });
      }
      return true;
    },
    [append],
  );

  const resetConversation = useCallback(() => {
    conversationRef.current += 1;
    stateRef.current = initialChatState;
    setChatState(initialChatState);
    setMessages([]);
    setTyping(false);
    setBusy(false);
    setInput("");
    cvRef.current = null;
    failedApplicationRef.current = null;
  }, []);

  const greet = useCallback(() => {
    const conversation = conversationRef.current;
    setBusy(true);
    botSay(welcomeMessages()).then(() => {
      if (conversation === conversationRef.current) setBusy(false);
    });
  }, [botSay]);

  /** Sends a finished chat application with the CV to /api/careers and reports the result */
  const sendApplication = useCallback(
    async (application: Application, conversation: number) => {
      const cv = cvRef.current;
      setTyping(true);
      const form = new FormData();
      for (const [key, val] of Object.entries(application)) form.append(key, val);
      form.append("consent", "on");
      if (cv) form.append("cv", cv);
      // The application is still sent if the chat is closed now; we just don't show the result
      const result = await submitApplication(form);
      if (conversation !== conversationRef.current) return;
      setTyping(false);
      const first = application.name.split(/\s+/)[0];
      if (result.ok) {
        failedApplicationRef.current = null;
        cvRef.current = null;
        append({
          from: "bot",
          tone: "success",
          text: `Your application has been received, ${first}. Your reference number is ${result.reference}. Our HR team will review your CV and contact you if your profile matches.`,
          chips: [{ label: "Main menu", value: "menu", tone: "muted" }],
        });
      } else {
        failedApplicationRef.current = application;
        append({
          from: "bot",
          tone: "error",
          text: `We couldn't send your application (${result.error}). Please try again in a moment.`,
          chips: [
            { label: "Send again", value: "resend-application" },
            { label: "Start over", value: "apply", tone: "muted" },
          ],
        });
      }
    },
    [append],
  );

  const send = useCallback(
    async (text: string, value?: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;
      const conversation = conversationRef.current;
      setBusy(true);
      setInput("");
      append({ from: "user", text: trimmed });

      if (value === "resend-application" && failedApplicationRef.current) {
        await sendApplication(failedApplicationRef.current, conversation);
        if (conversation === conversationRef.current) setBusy(false);
        return;
      }

      const reply = respond(trimmed, value, stateRef.current);
      updateChatState(reply.state);
      if (!(await botSay(reply.messages))) return;

      if (reply.submit) {
        setTyping(true);
        // The enquiry is still sent if the chat is closed now; we just don't show the result
        const result = await sendEnquiry(reply.submit);
        if (conversation !== conversationRef.current) return;
        setTyping(false);
        const first = reply.submit.name.split(/\s+/)[0];
        append(
          result.ok
            ? {
                from: "bot",
                tone: "success",
                text: `Your enquiry has been received, ${first}. A Hometech B2B specialist will contact you shortly.`,
                chips: [{ label: "Main menu", value: "menu", tone: "muted" }],
              }
            : {
                from: "bot",
                tone: "error",
                text: `We couldn't send your enquiry (${result.error}). Please try again, or reach us directly on WhatsApp.`,
                links: [
                  {
                    label: "Send on WhatsApp",
                    href: whatsappLink(
                      `Hello HCS, I'd like a quote for ${reply.submit.service}. I'm ${reply.submit.name} from ${reply.submit.company}, phone ${reply.submit.phone}.`,
                    ),
                    icon: "whatsapp",
                  },
                ],
                chips: [{ label: "Try again", value: "quote" }],
              },
        );
      }
      if (reply.apply) {
        await sendApplication(reply.apply, conversation);
        if (conversation !== conversationRef.current) return;
      }
      setBusy(false);
    },
    [append, botSay, busy, sendApplication],
  );

  /** A CV was picked: check it here first, so a wrong file is caught before upload */
  const onCvPicked = (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    const error = validateCv(file);
    if (error) {
      append({
        from: "bot",
        tone: "error",
        text: `${error}. Please choose another file.`,
        chips: [{ label: "📎 Attach CV", value: UPLOAD_CV }, { label: "Cancel application", value: "cancel", tone: "muted" }],
      });
      return;
    }
    cvRef.current = file;
    send(`📎 ${file.name} (${formatBytes(file.size)})`, "cv:attached");
  };

  const onChip = (chip: ChatChip) => {
    if (chip.value === UPLOAD_CV) fileRef.current?.click();
    else send(chip.label, chip.value);
  };

  const openChat = useCallback(() => {
    setOpen(true);
    dismissTeaser();
    greet();
  }, [greet]);

  /** Closing ends the conversation: the next open starts fresh */
  const closeChat = useCallback(() => {
    setOpen(false);
    resetConversation();
    launcherRef.current?.focus();
  }, [resetConversation]);

  const restart = () => {
    resetConversation();
    greet();
  };

  // Keep the newest message in view
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, typing, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeChat();
    window.addEventListener("keydown", onKey);
    // Don't pop the keyboard open on phones
    if (window.matchMedia("(min-width: 640px)").matches) inputRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeChat]);

  useEffect(() => {
    if (!busy && open && window.matchMedia("(min-width: 640px)").matches) inputRef.current?.focus();
  }, [busy, open]);

  const lastBotId = [...messages].reverse().find((m) => m.from === "bot")?.id;
  const inLead = chatState.lead !== null || !!chatState.apply;
  const askingForCv = chatState.apply?.step === "cv";

  return (
    <div className="relative">
      {teaser && !open && (
        <div className="absolute bottom-full right-0 mb-3 w-64 animate-chat-pop rounded-xl border border-light-outline-variant bg-pure-white p-3.5 pr-8 shadow-[0_12px_32px_rgba(11,31,58,0.16)]">
          <button
            type="button"
            onClick={dismissTeaser}
            aria-label="Dismiss"
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-neutral-50 transition-colors hover:bg-soft-grey hover:text-deep-navy"
          >
            <Icon name="close" className="text-[16px]" />
          </button>
          <button type="button" onClick={openChat} className="flex gap-2.5 text-left">
            <BotAvatar className="h-8 w-8" />
            <span>
              <span className="block font-title text-label-lg text-deep-navy">Welcome to HCS</span>
              <span className="block font-body text-body-sm text-light-on-surface-variant">
                Looking for products or a project quote? I can help.
              </span>
            </span>
          </button>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={open ? closeChat : openChat}
        aria-label={open ? "Close chat" : "Chat with HCS Concierge"}
        aria-expanded={open}
        title={open ? "Close chat" : "Chat with us"}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-warm-gold text-deep-navy shadow-[0_10px_24px_rgba(201,162,77,0.4)] transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <span className={cn("absolute transition-all duration-300", open ? "rotate-90 opacity-0" : "opacity-100")}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current">
            <path d="M12 3C6.48 3 2 6.92 2 11.75c0 2.5 1.2 4.74 3.12 6.33L4.4 21.2a.6.6 0 0 0 .86.67l3.5-1.83c1.02.28 2.1.43 3.24.43 5.52 0 10-3.92 10-8.75S17.52 3 12 3Zm-4.25 10a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm4.25 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm4.25 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z" />
          </svg>
        </span>
        <span className={cn("absolute transition-all duration-300", open ? "opacity-100" : "-rotate-90 opacity-0")}>
          <Icon name="close" />
        </span>
      </button>

      {open &&
        createPortal(
          <section
            role="dialog"
            aria-label="HCS Concierge chat"
            className="fixed inset-0 z-[70] flex animate-chat-pop flex-col overflow-hidden bg-soft-grey sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(640px,calc(100dvh-120px))] sm:w-[400px] sm:origin-bottom-right sm:rounded-xl sm:border sm:border-light-outline-variant sm:shadow-[0_24px_64px_rgba(11,31,58,0.28)]"
          >
            {/* Header */}
            <header className="relative overflow-hidden bg-deep-navy px-5 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-pure-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(201,162,77,0.28),transparent_65%)]"
              />
              <div className="relative flex items-center gap-3">
                <span className="relative">
                  <BotAvatar className="h-11 w-11 text-[12px]" />
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-deep-navy bg-[#25D366]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-headline text-title-lg font-medium leading-tight">HCS Concierge</p>
                </div>
                <button
                  type="button"
                  onClick={restart}
                  aria-label="Start a new conversation"
                  title="New conversation"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-80 transition-colors hover:bg-pure-white/10 hover:text-pure-white"
                >
                  <Icon name="refresh" className="text-[20px]" />
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Close chat"
                  title="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-80 transition-colors hover:bg-pure-white/10 hover:text-pure-white"
                >
                  <Icon name="close" className="text-[22px]" />
                </button>
              </div>
              <div className="relative mt-4 flex items-center gap-2 border-t border-pure-white/10 pt-3 font-label text-label-sm text-neutral-80">
                <Icon name="schedule" className="text-[16px] text-warm-gold" />
                Specialists available Mon – Sat, 9 AM – 7 PM IST
              </div>
            </header>

            {/* Messages */}
            <div
              ref={listRef}
              aria-live="polite"
              className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-5"
            >
              <div className="flex items-center gap-3 font-label text-[11px] uppercase tracking-[0.12em] text-neutral-50">
                <span className="h-px flex-1 bg-light-outline-variant" />
                Today
                <span className="h-px flex-1 bg-light-outline-variant" />
              </div>
              {messages.map((m) => (
                <ChatMessageView
                  key={m.id}
                  message={m}
                  showChips={m.id === lastBotId && !busy}
                  onChip={onChip}
                  onNavigate={() => {
                    // On phones the chat covers the page, so close it to show where the link went
                    if (!window.matchMedia("(min-width: 640px)").matches) closeChat();
                  }}
                />
              ))}
              {typing && <TypingIndicator />}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="border-t border-light-outline-variant bg-pure-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3"
            >
              <input
                ref={fileRef}
                type="file"
                accept={CV_ACCEPT}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
                onChange={(e) => onCvPicked(e.target.files?.[0])}
              />
              <div className="flex items-center gap-2 rounded-full border border-light-outline-variant bg-soft-grey py-1 pl-4 pr-1 transition-all duration-200 focus-within:border-warm-gold focus-within:bg-pure-white focus-within:ring-4 focus-within:ring-warm-gold/15">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={askingForCv ? "Tap 📎 to attach your CV" : inLead ? "Type your answer…" : "Type your message…"}
                  aria-label="Message"
                  maxLength={500}
                  disabled={busy}
                  className="min-w-0 flex-1 bg-transparent py-2 font-body text-body-sm text-deep-navy outline-none placeholder:text-neutral-50 disabled:cursor-wait"
                />
                {askingForCv && (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={busy}
                    aria-label="Attach CV"
                    title="Attach CV (PDF, DOC or DOCX, up to 5 MB)"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-deep-navy transition-colors hover:bg-warm-gold/20 disabled:text-neutral-50"
                  >
                    <Icon name="attach_file" className="text-[20px]" />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-deep-navy text-warm-gold transition-all duration-200 hover:bg-primary-20 disabled:bg-neutral-90 disabled:text-neutral-50"
                >
                  <Icon name="send" className="text-[18px]" />
                </button>
              </div>
              <p className="mt-2 px-2 font-label text-[11px] text-neutral-50">Automated assistant</p>
            </form>
          </section>,
          document.body,
        )}
    </div>
  );
}
