"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { STARTER_CHIPS, WELCOME, answer } from "@/lib/chat";
import type { ChatAction, ChatReply } from "@/lib/chat";
import type { PanelId } from "@/lib/content";
import type { Mood } from "@/components/mascot/Mascot3D";

const TICK_MS = 22;
const CHARS_PER_TICK = 2;
const MAX_LENGTH = 160;

type Message = {
  id: number;
  role: "bot" | "user";
  text: string;
  time: string;
  typing?: boolean;
  reply?: ChatReply;
  /** The robot has answered, so the sent message shows blue "read" ticks. */
  read?: boolean;
};

const nowLabel = () => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());

function TypedText({ text, onTick, onDone }: { text: string; onTick: () => void; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const doneRef = useRef(onDone);
  const tickRef = useRef(onTick);

  useEffect(() => {
    doneRef.current = onDone;
    tickRef.current = onTick;
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setShown((n) => {
        const next = Math.min(n + CHARS_PER_TICK, text.length);
        if (next >= text.length) window.clearInterval(id);
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [text]);

  useEffect(() => {
    tickRef.current();
    if (shown >= text.length) doneRef.current();
  }, [shown, text.length]);

  return <>{text.slice(0, shown)}</>;
}

const Ticks = ({ read }: { read: boolean }) => (
  <svg aria-hidden width="16" height="10" viewBox="0 0 16 10" fill="none" stroke={read ? "#2f9bf0" : "currentColor"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 5.5l2.6 2.6L9 1.8" />
    <path d="M6.4 6.4l1.7 1.7L13.6 1.8" />
  </svg>
);

const actionClass =
  "inline-flex h-7 cursor-pointer items-center rounded-full bg-white px-3 text-[12px] font-semibold text-accent-deep shadow-[0_1px_1px_rgba(70,44,10,0.16)] transition-colors hover:bg-[#fff6ef]";

export function ChatBot({
  hidden,
  reduced,
  onMood,
  onOpenPanel,
  onFocusChange,
}: {
  hidden: boolean;
  reduced: boolean;
  onMood: (mood: Mood, ms: number) => void;
  onOpenPanel: (id: PanelId) => void;
  onFocusChange: (focused: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chips, setChips] = useState<string[]>(STARTER_CHIPS);
  const [thinking, setThinking] = useState(false);
  const [input, setInput] = useState("");
  const [entered, setEntered] = useState(false);
  const idRef = useRef(1);
  const thinkingRef = useRef(false);
  const timers = useRef<number[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // The staggered intro delay only applies on first load, not when a panel closes
  useEffect(() => {
    const id = window.setTimeout(() => setEntered(true), 3200);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    // While a panel is open the chat is tucked away, so Esc belongs to the panel
    if (!open || hidden) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hidden]);

  const scrollDown = useCallback(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(scrollDown, [messages, thinking, scrollDown]);

  const finish = useCallback(
    (id: number, reply: ChatReply) => {
      setMessages((list) => list.map((m) => (m.id === id ? { ...m, typing: false } : m)));
      setChips(reply.chips ?? []);
      onMood(reply.mood === "talk" || reply.mood === "think" ? "idle" : reply.mood, 2600);
    },
    [onMood],
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim().slice(0, MAX_LENGTH);
      if (!text || thinkingRef.current) return;

      setMessages((list) => [...list, { id: idRef.current++, role: "user", text, time: nowLabel() }]);
      setChips([]);
      setInput("");
      setThinking(true);
      thinkingRef.current = true;
      onMood("think", 2000);

      const delay = reduced ? 0 : 600 + Math.min(text.length * 10, 500);
      const t = window.setTimeout(() => {
        const reply = answer(text);
        const id = idRef.current++;
        thinkingRef.current = false;
        setThinking(false);
        setMessages((list) => [
          ...list.map((m) => (m.role === "user" ? { ...m, read: true } : m)),
          { id, role: "bot", text: reply.text, time: nowLabel(), typing: !reduced, reply },
        ]);
        if (reduced) finish(id, reply);
        else onMood("talk", (reply.text.length / CHARS_PER_TICK) * TICK_MS + 150);
      }, delay);
      timers.current.push(t);
    },
    [finish, onMood, reduced],
  );

  const openChat = () => {
    if (messages.length === 0) {
      setMessages([{ id: 0, role: "bot", text: WELCOME, time: nowLabel() }]);
    }
    setOpen(true);
    onMood("wave", 1800);
  };

  const spring = reduced ? { duration: 0.01 } : { type: "spring" as const, stiffness: 260, damping: 24 };
  const lastBotId = [...messages].reverse().find((m) => m.role === "bot")?.id;
  const busy = thinking || messages.some((m) => m.typing);

  return (
    <motion.div
      className={`pointer-events-auto absolute right-[84%] top-[45%] z-20 hidden -translate-y-1/2 xl:block ${hidden ? "!pointer-events-none" : ""}`}
      initial={reduced ? false : { opacity: 0, x: 16 }}
      animate={{ opacity: hidden ? 0 : 1, x: 0 }}
      transition={reduced ? { duration: 0.01 } : { type: "spring", stiffness: 120, damping: 20, delay: hidden || entered ? 0 : 2 }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!open ? (
          <motion.button
            key="closed"
            type="button"
            onClick={openChat}
            aria-label="Ask the robot anything"
            className="wa-bubble wa-in wa-tail-right wa-tail group flex w-max !max-w-none cursor-pointer whitespace-nowrap items-center gap-2.5 !px-4 !py-2.5 text-left transition-shadow hover:shadow-[0_6px_18px_-6px_rgba(193,69,14,0.45)]"
            initial={reduced ? false : { opacity: 0, scale: 0.85 }}
            animate={reduced ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, y: [0, -3, 0] }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={reduced ? { duration: 0.01 } : { scale: spring, opacity: { duration: 0.2 }, y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" } }}
            style={{ transformOrigin: "100% 20%" }}
          >
            <span className="relative grid size-2.5 place-items-center" aria-hidden>
              <span className="absolute size-full animate-ping rounded-full bg-accent/50 motion-reduce:animate-none" />
              <span className="size-2 rounded-full bg-accent" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">Ask me anything</span>
          </motion.button>
        ) : (
          <motion.section
            key="open"
            aria-label="Chat with the robot"
            className="relative flex w-[300px] flex-col rounded-[18px] bg-[#f3ecdf] shadow-[0_30px_60px_-24px_rgba(70,44,10,0.45),0_10px_24px_-12px_rgba(70,44,10,0.25)] ring-1 ring-black/[0.06]"
            initial={reduced ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ scale: spring, opacity: { duration: 0.2 } }}
            onAnimationComplete={() => inputRef.current?.focus({ preventScroll: true })}
            style={{ transformOrigin: "100% 50%" }}
          >
            <header className="flex items-center gap-2.5 rounded-t-[18px] bg-white/90 px-3 py-2.5 shadow-[0_1px_0_rgba(70,44,10,0.08)]">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#171513]" aria-hidden>
                <span className="flex gap-1.5">
                  <i className="h-3 w-1.5 rounded-full bg-[#ffc15e]" />
                  <i className="h-3 w-1.5 rounded-full bg-[#ffc15e]" />
                </span>
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[14.5px] font-semibold">Shivam&apos;s robot</p>
                <p className="flex items-center gap-1.5 text-[11.5px] text-muted">
                  {thinking || messages.some((m) => m.typing) ? (
                    "typing…"
                  ) : (
                    <>
                      <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
                      online
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="grid size-7 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-ink/[0.07] hover:text-ink"
              >
                <svg aria-hidden width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            <div
              ref={scroller}
              role="log"
              aria-live="polite"
              className="chat-body no-scrollbar flex h-[clamp(170px,calc(100svh-560px),310px)] flex-col gap-1.5 overflow-y-auto px-3 py-3"
            >
              <span className="mx-auto mb-1 rounded-md bg-white/80 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[.08em] text-muted shadow-[0_1px_1px_rgba(70,44,10,0.1)]">
                Today
              </span>

              {messages.map((m, i) => {
                const startsGroup = i === 0 || messages[i - 1].role !== m.role;
                return (
                  <div key={m.id} className="flex flex-col gap-1.5">
                    <p className={`wa-bubble whitespace-pre-line ${m.role === "bot" ? "wa-in" : "wa-out"} ${startsGroup ? "wa-tail" : ""}`}>
                      {m.typing && m.reply ? (
                        <TypedText text={m.text} onTick={scrollDown} onDone={() => finish(m.id, m.reply!)} />
                      ) : (
                        m.text
                      )}
                      <span className="wa-time" aria-hidden>
                        {m.time}
                        {m.role === "user" && <Ticks read={!!m.read} />}
                      </span>
                    </p>
                    {m.role === "bot" && !m.typing && m.id === lastBotId && m.reply?.actions && (
                      <div className="flex flex-wrap gap-1.5">
                        {m.reply.actions.map((a: ChatAction) =>
                          a.href ? (
                            <a
                              key={a.label}
                              className={actionClass}
                              href={a.href}
                              {...(a.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                            >
                              {a.label}
                            </a>
                          ) : (
                            <button key={a.label} type="button" className={actionClass} onClick={() => a.panel && onOpenPanel(a.panel)}>
                              {a.label}
                            </button>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {thinking && (
                <span className="wa-bubble wa-in wa-tail flex w-fit gap-1 !px-3 !py-3" aria-label="The robot is typing">
                  {[0, 1, 2].map((i) => (
                    <i key={i} className="size-1.5 animate-bounce rounded-full bg-muted/70 motion-reduce:animate-none" style={{ animationDelay: `${i * 140}ms` }} />
                  ))}
                </span>
              )}
            </div>

            {chips.length > 0 && !busy && (
              <div className="flex flex-wrap gap-1.5 bg-[#f3ecdf] px-3 pb-2 pt-1">
                {chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => send(chip)}
                    className="cursor-pointer rounded-full border border-accent/40 bg-white px-2.5 py-1 text-[11.5px] font-medium text-accent-deep transition-colors hover:bg-[#fff6ef]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            <form
              className="flex items-center gap-2 rounded-b-[18px] bg-white/90 p-2.5"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => onFocusChange(true)}
                onBlur={() => onFocusChange(false)}
                maxLength={MAX_LENGTH}
                placeholder="Message"
                aria-label="Ask the robot a question"
                className="h-9 min-w-0 flex-1 rounded-full border border-ink/15 bg-white px-4 text-[14px] outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,106,43,0.16)]"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={!input.trim()}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-accent text-white transition-[transform,opacity] hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:scale-100"
              >
                <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.4 20.4 21 12.6a.8.8 0 0 0 0-1.5L3.4 3.3a.8.8 0 0 0-1.1.9l1.7 6.1 8.6 1.7-8.6 1.7-1.7 6.1a.8.8 0 0 0 1.1.9Z" />
                </svg>
              </button>
            </form>

            <span
              aria-hidden
              className="absolute -right-[7px] top-1/2 size-3.5 -translate-y-1/2 rotate-45 rounded-[3px] bg-white/90"
            />
          </motion.section>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
