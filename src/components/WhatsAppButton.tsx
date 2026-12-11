"use client";

import { useSettings } from "@/providers/SettingsProvider";

export default function WhatsAppButton() {
  const { settings } = useSettings();
  const rawPhone = settings.whatsapp_number || settings.contact_phone || "+8801700000000";
  const digits = rawPhone.replace(/[^\d]/g, "");

  if (!digits) return null;

  const storeName = settings.store_name || "Dew Mart BD";
  const message = encodeURIComponent(`Hi ${storeName}! I have a question about your products.`);
  const href = `https://wa.me/${digits}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message us on WhatsApp"
      title="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#25D366]/30 transition-transform duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
    >
      <span className="pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 sm:block">
        Message us on WhatsApp
      </span>
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 fill-current"
        aria-hidden="true"
      >
        <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.352.615 4.652 1.784 6.678L2.55 29.45l6.934-1.819A13.275 13.275 0 0 0 16.004 29.333C23.368 29.333 29.34 23.36 29.34 16c0-7.36-5.973-13.333-13.337-13.333Zm7.772 18.88c-.328.923-1.916 1.766-2.648 1.874-.675.1-1.529.142-2.468-.156-.569-.181-1.298-.423-2.231-.826-3.927-1.696-6.491-5.65-6.687-5.91-.195-.26-1.595-2.121-1.595-4.047 0-1.926 1.01-2.874 1.368-3.266.358-.391.782-.489 1.043-.489.26 0 .521.003.749.014.24.012.562-.091.879.671.326.782 1.108 2.704 1.205 2.9.098.195.163.423.033.683-.13.26-.195.423-.391.651-.195.228-.411.51-.586.684-.195.195-.399.407-.171.798.228.391 1.012 1.669 2.172 2.703 1.492 1.331 2.749 1.744 3.14 1.94.391.195.619.163.847-.098.228-.26.977-1.14 1.238-1.531.26-.391.521-.326.879-.195.358.13 2.28 1.075 2.671 1.271.391.195.651.293.749.456.098.163.098.944-.23 1.867Z" />
      </svg>
    </a>
  );
}
