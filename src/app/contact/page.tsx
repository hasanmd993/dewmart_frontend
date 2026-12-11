"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send, CheckCircle2 } from "lucide-react";
import { submitContactInquiryApi } from "@/lib/api";
import { useSettings } from "@/providers/SettingsProvider";

export default function ContactPage() {
  const { settings } = useSettings();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    const res = await submitContactInquiryApi({
      name,
      email,
      phone,
      subject,
      message,
    });
    setSubmitting(false);

    if (res?.success) {
      setStatus({
        type: "ok",
        text: "Thank you! Your message has been sent to the Dew Mart BD team.",
      });
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } else {
      setStatus({
        type: "err",
        text: res?.message || "Could not send message. Please try again.",
      });
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <div className="grid gap-8 md:grid-cols-[1fr_1.3fr]">
        <div className="rounded-2xl border border-teal-100 bg-[#f0fdfa] p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0d9488]">
            Get in Touch
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-900">
            Contact Dew Mart BD
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Have questions about skincare routines, product authenticity, or an
            existing order? Our beauty advisors are here to help.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-zinc-700">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0d9488]" />
              <span>
                {settings.contact_address ||
                  "House 12, Road 5, Dhanmondi, Dhaka-1205, Bangladesh"}
              </span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0 text-[#0d9488]" />
              <span>{settings.contact_phone || "+880-1700-000000"}</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-5 w-5 shrink-0 text-[#0d9488]" />
              <span>{settings.contact_email || "support@dewmartbd.com"}</span>
            </li>
          </ul>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 className="text-xl font-extrabold text-zinc-900">
            Send Us a Message
          </h2>

          {status && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-lg p-3 text-xs font-semibold ${
                status.type === "ok"
                  ? "bg-teal-50 text-[#0f766e]"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {status.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              {status.text}
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-[#0d9488]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-[#0d9488]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-[#0d9488]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-[#0d9488]"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Message *
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-[#0d9488]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0d9488] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0f766e] disabled:opacity-60 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </main>
  );
}
