"use client";

import { Printer } from "lucide-react";

export default function PublicPrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90"
    >
      <Printer className="w-4 h-4" aria-hidden="true" />
      <span>Download / Print PDF</span>
    </button>
  );
}
