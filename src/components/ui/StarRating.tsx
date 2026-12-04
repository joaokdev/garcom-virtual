"use client";

import { useRef, useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const display = hovered ?? value;

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, star: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = star === 5 ? 1 : star + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = star === 1 ? 5 : star - 1;
    if (event.key === "Home") next = 1;
    if (event.key === "End") next = 5;
    if (next === null) return;
    event.preventDefault();
    onChange(next);
    buttonRefs.current[next - 1]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={label} className="flex items-center justify-center gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          tabIndex={value === star || (value < 1 && star === 1) ? 0 : -1}
          ref={(node) => { buttonRefs.current[star - 1] = node; }}
          onKeyDown={(event) => handleKeyDown(event, star)}
          aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(null)}
          onClick={() => onChange(star)}
          className="p-1.5 transition-transform active:scale-90"
        >
          <Star
            className={cn(
              "h-9 w-9 transition-colors",
              star <= display ? "fill-brand text-brand" : "fill-transparent text-line"
            )}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}
