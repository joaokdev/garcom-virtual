"use client";

import { useState } from "react";
import { Settings } from "lucide-react";
import { SettingsSheet } from "@/components/layout/SettingsSheet";

export function AppearanceButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Idioma e aparência"
        title="Idioma e aparência"
        className="grid h-11 w-11 place-items-center rounded-2xl border border-line/80 bg-paper/75 text-ink-soft shadow-sm backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-paper hover:text-brand active:scale-95"
      >
        <Settings className="h-4.5 w-4.5" />
      </button>
      <SettingsSheet isOpen={open} onClose={() => setOpen(false)} />
    </>
  );
}
