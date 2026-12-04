"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { FishEyeDock } from "@/components/ui/FishEyeDock";
import { useTranslation } from "@/lib/i18n/useTranslation";
import type { Category } from "@/types";

export function CategoryNav({
  categories,
  activeId,
  onSelect,
}: {
  categories: Category[];
  activeId: string | null;
  onSelect: (id: string) => void;
}) {
  const { text } = useTranslation();
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const button = activeRef.current;
    const root = button?.closest<HTMLElement>("[data-fisheye-root]");
    const track = root?.querySelector<HTMLElement>(".scroll-no-bar");
    if (!button || !track) return;
    const nextLeft = button.offsetLeft - (track.clientWidth - button.offsetWidth) / 2;
    track.scrollTo({ left: nextLeft, behavior: "smooth" });
  }, [activeId]);

  return (
    <FishEyeDock aria-label="Categorias do cardápio" className="scroll-no-bar flex min-w-0 gap-2 overflow-x-auto px-5 py-3.5 sm:px-6">
      {categories.map((category) => {
        const isActive = category.id === activeId;
        return (
          <button
            key={category.id}
            ref={isActive ? activeRef : undefined}
            type="button"
            onClick={() => onSelect(category.id)}
            data-fisheye-item=""
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "fisheye-item relative flex min-h-11 shrink-0 items-center rounded-full px-5 py-2.5 text-sm font-semibold active:scale-95 transition-transform duration-150",
              isActive ? "text-paper" : "text-ink-soft hover:text-ink"
            )}
          >
            {/* Pílula que "desliza" magneticamente entre as categorias — a mesma
                camada visual se move de um botão pro outro (layoutId compartilhado)
                em vez de sumir e reaparecer, o que dá a sensação de app nativo. */}
            {isActive && (
              <motion.span
                layoutId="category-pill"
                transition={{ type: "spring", bounce: 0.22, duration: 0.5 }}
                className="absolute inset-0 rounded-full bg-ink"
              />
            )}
            {!isActive && (
              <span className="absolute inset-0 rounded-full border border-line" aria-hidden="true" />
            )}
            <span className="relative">{text(category.name)}</span>
          </button>
        );
      })}
    </FishEyeDock>
  );
}
