"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Copy,
  Check,
  Mail,
  Send,
  AlertCircle,
  Loader2,
  Clock,
  MapPin,
  Sparkles,
} from "lucide-react";
import { submitContactMessage } from "@/lib/api";
import { SectionHeader } from "./SectionHeader";
import type { Profile } from "@/types/portfolio";

interface ContactSectionProps {
  profile: Profile;
}

const BUDGET_OPTIONS = [
  "Under $1,500",
  "$1,500 – $5,000",
  "$5,000 – $12,000",
  "$12,000+",
  "Full-Time / Retainer",
];

export function ContactSection({ profile }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [budget, setBudget] = useState("$1,500 – $5,000");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const res = await submitContactMessage({
        name,
        email,
        subject: subject || "Portfolio Collaboration Inquiry",
        budget_range: budget,
        message,
      });

      setStatusMessage(res.message || "Message saved! Kavin will reply shortly.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not reach PHP backend.";
      setErrorMessage(
        `${msg} (Start the PHP API server to persist messages into MySQL.)`
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="relative py-12 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Side */}
          <div className="lg:col-span-5 space-y-7">
            <SectionHeader
              as="h1"
              icon={Mail}
              eyebrow="Contact Studio"
              title="Let's build something"
              highlight="remarkable together."
              description="Have an ambitious product, SaaS dashboard, or full-stack web platform in mind? Send a brief note and it goes straight to my inbox."
            />

            <div className="space-y-3">
              {/* Email */}
              <div
                className="flex items-center justify-between gap-3 rounded-2xl border p-4"
                style={{ borderColor: "#f59e0b40", backgroundColor: "#f59e0b0f" }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Direct Email
                    </p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="block truncate text-sm font-semibold text-[var(--text-primary)] hover:underline"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className="flex items-center gap-3 rounded-2xl border p-4"
                  style={{ borderColor: "#10b98140", backgroundColor: "#10b9810f" }}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Response</p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">Under 24 hours</p>
                  </div>
                </div>
                <div
                  className="flex items-center gap-3 rounded-2xl border p-4"
                  style={{ borderColor: "#e07a5f40", backgroundColor: "#e07a5f0f" }}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "#e07a5f22", color: "#e07a5f" }}
                  >
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Based in</p>
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{profile.location}</p>
                  </div>
                </div>
              </div>

              <div
                className="flex items-center gap-3 rounded-2xl border p-4"
                style={{ borderColor: "#6366f140", backgroundColor: "#6366f10f" }}
              >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Availability</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{profile.availability_status}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="relative overflow-hidden rounded-3xl atelier-panel p-6 sm:p-8 space-y-5"
            >
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-1.5"
                style={{ background: "linear-gradient(90deg, #c85a3a, #e07a5f, #f2a65a, #6366f1)" }}
              />
              <div className="flex items-center gap-3 pt-1">
                <span className="btn-brand flex h-10 w-10 items-center justify-center rounded-xl">
                  <Send className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">Send a message</h2>
                  <p className="text-xs text-[var(--text-muted)]">Fields marked * are required</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-subject"
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="SaaS Web Platform Redesign"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-budget"
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Estimated Budget
                  </label>
                  <select
                    id="contact-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="text-xs font-medium text-[var(--text-secondary)]"
                >
                  Project Details *
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your goals, timeline, and what we're building..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-border)] focus:outline-none resize-y"
                />
              </div>

              {statusMessage && (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-400">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-brand w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending to PHP Backend...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
