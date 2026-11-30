"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { CheckIcon, ChatIcon, GithubIcon, LinkedinIcon, MailIcon } from "../icons";
import { site } from "@/lib/content";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactPanel({ onSent }: { onSent: () => void }) {
  const [status, setStatus] = useState<Status>("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");

    try {
      if (site.formEndpoint) {
        const res = await fetch(site.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Request failed");
      } else {
        const subject = encodeURIComponent(`Hello from ${data.name}`);
        const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
        window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
      }
      setStatus("sent");
      form.reset();
      onSent();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2.5">
        <a className="btn btn-primary" href={`mailto:${site.email}`}>
          <MailIcon width={18} height={18} /> Email
        </a>
        <a className="btn btn-ghost" href={site.linkedin} target="_blank" rel="noopener noreferrer">
          <LinkedinIcon width={18} height={18} /> LinkedIn
        </a>
        <a className="btn btn-ghost" href={`https://github.com/${site.github}`} target="_blank" rel="noopener noreferrer">
          <GithubIcon width={18} height={18} /> GitHub
        </a>
        {site.whatsapp && (
          <a className="btn btn-ghost" href={site.whatsapp} target="_blank" rel="noopener noreferrer">
            <ChatIcon width={18} height={18} /> WhatsApp
          </a>
        )}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3" aria-label="Contact form">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>Name</span>
            <input name="name" type="text" autoComplete="name" required placeholder="Ada Lovelace" />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" autoComplete="email" required placeholder="ada@example.com" />
          </label>
        </div>
        <label className="field">
          <span>Message</span>
          <textarea name="message" rows={3} required placeholder="Tell me what you're building…" />
        </label>
        <div className="flex items-center gap-3">
          <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send message"}
          </button>
          <p role="status" aria-live="polite" className="text-[14px]">
            {status === "sent" && (
              <span className="flex items-center gap-1.5 text-[#2f7a52]">
                <CheckIcon width={16} height={16} /> {site.formEndpoint ? "Sent. Thank you!" : "Your mail app should open now."}
              </span>
            )}
            {status === "error" && <span className="text-[#b3341b]">Couldn&apos;t send. Try the email button instead.</span>}
          </p>
        </div>
      </form>
    </div>
  );
}
