"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, UtensilsCrossed } from "lucide-react";
import { formatCurrencyCents } from "@/lib/i18n";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { cn } from "@/lib/utils";
import type { MenuItem } from "@/types";

function ItemImage({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={cn("flex items-center justify-center bg-line/50 text-ink-faint", className)}>
        <UtensilsCrossed className="h-7 w-7" strokeWidth={1.1} />
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 640px) 50vw, 280px"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function MenuItemCard({ item, onSelect }: { item: MenuItem; onSelect: (item: MenuItem) => void }) {
  const { t, text } = useTranslation();
  const name = text(item.name);
  const description = text(item.description);
  const hasVariablePrice = item.optionGroups.some((g) => g.choices.some((c) => c.priceDeltaCents > 0));

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(item)}
      disabled={!item.isAvailable}
      whileTap={item.isAvailable ? { scale: 0.975 } : undefined}
      className={cn(
        "group menu-item-surface flex w-full items-center gap-3.5 rounded-[1.35rem] border border-line/55 bg-paper/68 p-3 text-left shadow-[0_5px_16px_rgb(50_32_19/0.035)] transition-[transform,box-shadow,border-color,background] duration-300 hover:-translate-y-0.5 hover:border-brand/20 hover:bg-paper hover:shadow-[0_14px_30px_rgb(50_32_19/0.09)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
        "disabled:cursor-not-allowed disabled:opacity-45"
      )}
    >
      <ItemImage
        src={item.imageUrl}
        alt={name}
        className="h-[92px] w-[92px] shrink-0 rounded-[1.05rem] shadow-[0_5px_14px_rgb(30_20_14/0.1)] sm:h-[104px] sm:w-[104px]"
      />

      <div className="min-w-0 flex-1 py-1">
        <div className="flex items-start justify-between gap-2.5">
          <h3 className="font-display text-[1.12rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink">
            {name}
          </h3>
        </div>

        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.5] text-ink-soft">
          {description}
        </p>

        {(item.isChefRecommendation || item.tags.length > 0 || !item.isAvailable) && (
          <div className="mt-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.08em]">
            {!item.isAvailable && (
              <span className="text-danger">{t("menu.unavailable")}</span>
            )}
            {item.isAvailable && item.isChefRecommendation && (
              <span className="text-brand">{t("menu.chefRecommendation")}</span>
            )}
            {item.isAvailable && item.tags.length > 0 && (
              <span className="text-ink-faint">
                {item.isChefRecommendation && "· "}
                {item.tags.join(" · ")}
              </span>
            )}
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end justify-between self-stretch py-1">
        <span className="rounded-full bg-stone/90 px-2.5 py-1 font-display text-[13px] font-semibold tracking-[-0.02em] text-ink">
          {hasVariablePrice && <span className="mr-1 text-[9px] font-sans font-medium uppercase tracking-wider text-ink-faint">a partir de</span>}
          {formatCurrencyCents(item.priceCents)}
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full border border-brand/20 bg-brand/[0.07] text-brand transition group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground">
          <Plus className="h-4 w-4" strokeWidth={2.2} />
        </span>
      </div>
    </motion.button>
  );
}
