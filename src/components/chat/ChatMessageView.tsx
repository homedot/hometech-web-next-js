import Image from "next/image";
import Link from "next/link";
import type { ChatChip, ChatLink, ChatMessage } from "@/lib/chatbot";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { socialIcons } from "@/components/ui/SocialLinks";

const timeFormat = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });

export function BotAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-deep-navy font-headline text-[10px] font-medium tracking-wider text-warm-gold ring-1 ring-warm-gold/40",
        className,
      )}
    >
      HCS
    </span>
  );
}

function LinkIcon({ icon }: { icon: ChatLink["icon"] }) {
  if (icon === "whatsapp")
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
        {socialIcons.whatsapp}
      </svg>
    );
  const names = { call: "call", directions: "directions", mail: "mail", arrow: "arrow_outward" } as const;
  return <Icon name={names[icon]} className="text-[18px]" />;
}

type Props = {
  message: ChatMessage;
  /** Chips are only offered on the latest bot message */
  showChips: boolean;
  onChip: (chip: ChatChip) => void;
  onNavigate: () => void;
};

export function ChatMessageView({ message, showChips, onChip, onNavigate }: Props) {
  const isBot = message.from === "bot";
  const time = timeFormat.format(message.time);

  if (!isBot) {
    return (
      <div className="flex animate-msg-in flex-col items-end gap-1">
        <p className="max-w-[82%] whitespace-pre-line break-words rounded-2xl rounded-br-md bg-deep-navy px-4 py-2.5 font-body text-body-sm text-pure-white shadow-sm">
          {message.text}
        </p>
        <span className="pr-1 font-label text-[11px] text-neutral-50">{time}</span>
      </div>
    );
  }

  return (
    <div className="flex animate-msg-in gap-2.5">
      <BotAvatar className="mt-0.5 h-8 w-8" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <p
          className={cn(
            "max-w-[92%] whitespace-pre-line break-words rounded-2xl rounded-tl-md border bg-pure-white px-4 py-2.5 font-body text-body-sm text-light-on-surface shadow-[0_1px_2px_rgba(11,31,58,0.06)]",
            message.tone === "success" && "border-success/30 bg-[#f1f8f4]",
            message.tone === "error" && "border-error/30 bg-[#fdf2f2]",
            !message.tone && "border-light-outline-variant",
          )}
        >
          {message.tone === "success" && (
            <Icon name="check_circle" filled className="mr-1.5 -mt-0.5 text-[18px] text-success" />
          )}
          {message.text}
        </p>

        {message.cards && (
          <div className="flex w-full max-w-[92%] flex-col gap-2">
            {message.cards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                onClick={card.external ? undefined : onNavigate}
                target={card.external ? "_blank" : undefined}
                rel={card.external ? "noopener noreferrer" : undefined}
                className="group flex items-center gap-3 rounded-xl border border-light-outline-variant bg-pure-white p-2.5 transition-all duration-200 hover:border-warm-gold/60 hover:shadow-[0_6px_16px_rgba(11,31,58,0.08)]"
              >
                {card.image ? (
                  <Image
                    src={card.image}
                    alt=""
                    width={52}
                    height={52}
                    className="h-[52px] w-[52px] shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-soft-grey text-warm-gold">
                    <Icon name={card.icon ?? "arrow_outward"} className="text-[22px]" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-title text-label-lg text-deep-navy">{card.title}</span>
                  <span className="line-clamp-2 font-body text-[12.5px] leading-[18px] text-light-on-surface-variant">
                    {card.text}
                  </span>
                </span>
                <Icon
                  name={card.external ? "play_circle" : "chevron_right"}
                  className="shrink-0 text-[20px] text-neutral-50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-warm-gold"
                />
              </Link>
            ))}
          </div>
        )}

        {message.links && (
          <div className="flex max-w-[92%] flex-wrap gap-2">
            {message.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3.5 py-2 font-label text-label-md transition-all duration-200 hover:-translate-y-px",
                  link.icon === "whatsapp"
                    ? "bg-[#25D366] text-pure-white hover:shadow-[0_6px_14px_rgba(37,211,102,0.3)]"
                    : "bg-deep-navy text-pure-white hover:shadow-[0_6px_14px_rgba(11,31,58,0.25)]",
                )}
              >
                <LinkIcon icon={link.icon} />
                {link.label}
              </a>
            ))}
          </div>
        )}

        {showChips && message.chips && (
          <div className="flex flex-wrap gap-2 pt-0.5">
            {message.chips.map((chip) => (
              <button
                key={chip.value}
                type="button"
                onClick={() => onChip(chip)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-left font-label text-label-md transition-all duration-200 active:scale-95",
                  chip.tone === "muted"
                    ? "border-light-outline-variant bg-transparent text-light-on-surface-variant hover:border-neutral-80 hover:text-deep-navy"
                    : "border-warm-gold/60 bg-pure-white text-deep-navy hover:border-warm-gold hover:bg-warm-gold hover:text-deep-navy hover:shadow-[0_4px_12px_rgba(201,162,77,0.3)]",
                )}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        <span className="pl-1 font-label text-[11px] text-neutral-50">HCS Concierge · {time}</span>
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex animate-msg-in gap-2.5" role="status" aria-label="HCS Concierge is typing">
      <BotAvatar className="h-8 w-8" />
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-light-outline-variant bg-pure-white px-4 py-3.5">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-warm-gold"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
