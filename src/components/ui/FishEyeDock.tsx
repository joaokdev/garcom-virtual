"use client";

import { useRef } from "react";
import type { ComponentPropsWithoutRef, PointerEvent as ReactPointerEvent } from "react";

type FishEyeDockProps = ComponentPropsWithoutRef<"nav">;

function resetLens(root: HTMLElement) {
  root.dataset.fisheyeActive = "false";
  root.style.removeProperty("--glass-x");
  root.style.removeProperty("--glass-y");

  root.querySelectorAll<HTMLElement>("[data-fisheye-item]").forEach((item) => {
    item.style.removeProperty("--fisheye-scale");
    item.style.removeProperty("--fisheye-lift");
  });
}

function updateLens(root: HTMLElement, pointerX: number, pointerY: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    resetLens(root);
    return;
  }

  const bounds = root.getBoundingClientRect();
  if (bounds.width === 0) return;
  root.dataset.fisheyeActive = "true";

  root.style.setProperty("--glass-x", `${((pointerX - bounds.left) / bounds.width) * 100}%`);
  root.style.setProperty("--glass-y", `${((pointerY - bounds.top) / Math.max(bounds.height, 1)) * 100}%`);

  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-fisheye-item]"));
  const radius = Math.max(58, Math.min(104, bounds.width / Math.max(items.length, 1) * 0.9));

  for (const item of items) {
    const itemBounds = item.getBoundingClientRect();
    const distance = Math.abs(pointerX - (itemBounds.left + itemBounds.width / 2));
    const influence = Math.exp(-0.5 * (distance / radius) ** 2);

    item.style.setProperty("--fisheye-scale", (1 + influence * 0.46).toFixed(3));
    item.style.setProperty("--fisheye-lift", `${(influence * -13).toFixed(2)}px`);
  }
}

export function FishEyeDock({ className, onPointerMove, onPointerLeave, onPointerDown, children, ...props }: FishEyeDockProps) {
  const rootRef = useRef<HTMLElement>(null);
  const touchResetRef = useRef<number | null>(null);

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    onPointerMove?.(event);
    if (rootRef.current) updateLens(rootRef.current, event.clientX, event.clientY);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    onPointerDown?.(event);
    if (touchResetRef.current !== null) window.clearTimeout(touchResetRef.current);
    if (rootRef.current) updateLens(rootRef.current, event.clientX, event.clientY);
    if (event.pointerType === "touch" && rootRef.current) {
      const root = rootRef.current;
      touchResetRef.current = window.setTimeout(() => resetLens(root), 900);
    }
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLElement>) {
    onPointerLeave?.(event);
    if (event.pointerType === "touch") return;
    if (rootRef.current) resetLens(rootRef.current);
  }

  return (
    <nav
      {...props}
      ref={rootRef}
      className="relative isolate"
      data-fisheye-root=""
      data-fisheye-active="false"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
    >
      <span className="fisheye-lens" aria-hidden="true" />
      <div className={className}>{children}</div>
    </nav>
  );
}
