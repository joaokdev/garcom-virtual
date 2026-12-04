"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { RestaurantMark } from "@/components/brand/RestaurantMark";
import type { Restaurant } from "@/types";

export function MenuHero({ restaurant }: { restaurant: Restaurant }) {
  return (
    <section
      data-menu-hero
      className="relative isolate overflow-hidden px-5 pb-7 pt-7 sm:px-6"
      style={{
        background:
          restaurant.heroImageUrl
            ? `linear-gradient(180deg, rgb(18 14 11 / 0.03) 18%, rgb(18 14 11 / 0.84) 100%)`
            : "linear-gradient(155deg, color-mix(in srgb, var(--brand) 16%, var(--color-stone)) 0%, var(--color-stone) 80%)",
      }}
    >
      {restaurant.heroImageUrl && (
        <Image
          src={restaurant.heroImageUrl}
          alt=""
          fill
          unoptimized
          priority
          sizes="100vw"
          className="hero-image absolute inset-0 -z-10 object-cover"
        />
      )}
      <div className="hero-grain pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <RestaurantMark name={restaurant.name} logoIcon={restaurant.logoIcon} logoUrl={restaurant.logoUrl} size="md" className="hero-brand-mark shadow-[var(--shadow-card)]" />
      </motion.div>
      {restaurant.heroAnnouncement && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="mt-5 inline-flex rounded-full border border-white/25 bg-black/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md"
        >
          {restaurant.heroAnnouncement}
        </motion.p>
      )}
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className={`mt-4 font-display text-[2rem] font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[2.6rem] ${restaurant.heroImageUrl ? "text-white drop-shadow-[0_3px_18px_rgb(0_0_0/0.4)]" : "text-ink"}`}
      >
        {restaurant.name}
      </motion.h1>
      {restaurant.tagline && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className={`mt-2 max-w-sm text-[13.5px] leading-relaxed ${restaurant.heroImageUrl ? "text-white/80" : "text-ink-soft"}`}
        >
          {restaurant.tagline}
        </motion.p>
      )}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "left" }}
        className="mt-5 h-[2px] w-12 rounded-full bg-brand"
      />
    </section>
  );
}
