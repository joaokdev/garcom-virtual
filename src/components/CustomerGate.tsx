"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";
import { RestaurantMark } from "@/components/brand/RestaurantMark";
import { Signature } from "@/components/brand/Signature";
import { Button } from "@/components/ui/Button";
import { createTableSession, type TableSession } from "@/lib/table-session";
import type { Restaurant, RestaurantTableInfo } from "@/types";

export function CustomerGate({
  restaurant,
  table,
  onEnter,
}: {
  restaurant: Restaurant;
  table: RestaurantTableInfo;
  onEnter: (session: TableSession) => void;
}) {
  const [username, setUsername] = useState(table.tableLogin ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/table-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: restaurant.slug,
          tableToken: table.qrToken,
          username: username.trim(),
          password,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Confira o usuário e a senha desta mesa.");
        return;
      }
      onEnter(createTableSession(restaurant.id, table.id));
    } catch {
      setError("Não foi possível conectar. Verifique a internet e tente outra vez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="table-gate ambient-light relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden px-5 py-10 sm:px-8"
      style={{
        "--brand": restaurant.primaryColor,
        "--brand-foreground": "#fffaf5",
        "--accent": restaurant.accentColor,
      } as React.CSSProperties}
    >
      <div className="gate-orb gate-orb-one" aria-hidden="true" />
      <div className="gate-orb gate-orb-two" aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.72, ease: [0.2, 0.75, 0.2, 1] }}
        className="relative z-10 w-full max-w-[440px]"
      >
        <div className="mb-7 flex items-center justify-center gap-3">
          <RestaurantMark
            name={restaurant.name}
            logoIcon={restaurant.logoIcon}
            logoUrl={restaurant.logoUrl}
            size="md"
            className="gate-mark"
          />
          <div className="text-left">
            <p className="font-display text-lg font-semibold leading-tight text-ink">{restaurant.name}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-faint">Uma experiência à mesa</p>
          </div>
        </div>

        <section className="gate-glass liquid-glass rounded-[2rem] p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
                <Sparkles className="h-3.5 w-3.5" /> Bem-vindo
              </p>
              <h1 className="font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-[2.35rem]">
                Seu lugar<br />à mesa.
              </h1>
            </div>
            <div className="table-number-badge">
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-faint">Mesa</span>
              <span className="font-display text-2xl font-semibold leading-none text-ink">{table.label.replace(/^mesa\s*/i, "")}</span>
            </div>
          </div>

          {restaurant.tagline && (
            <p className="mb-6 max-w-xs text-[13px] leading-relaxed text-ink-soft">{restaurant.tagline}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="ml-1 text-[11px] font-semibold text-ink-soft">Usuário da mesa</span>
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Ex.: mesa-01"
                autoComplete="username"
                autoCapitalize="none"
                required
                className="gate-input liquid-glass-well w-full rounded-2xl px-4 py-3.5 text-sm text-ink outline-none transition focus:ring-2 focus:ring-brand/40"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="ml-1 text-[11px] font-semibold text-ink-soft">Senha de acesso</span>
              <span className="relative block">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Digite a senha da mesa"
                  autoComplete="current-password"
                  required
                  className="gate-input liquid-glass-well w-full rounded-2xl py-3.5 pl-11 pr-12 text-sm text-ink outline-none transition focus:ring-2 focus:ring-brand/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-ink-faint transition hover:bg-white/10 hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            {error && <p role="alert" className="rounded-xl border border-danger/20 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger">{error}</p>}

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading} className="gate-submit !mt-6">
              <span className="inline-flex items-center gap-2">Abrir o cardápio <ArrowUpRight className="h-4 w-4" /></span>
            </Button>
          </form>

          <p className="mt-5 text-center text-[10px] leading-relaxed text-ink-faint">Acesso exclusivo para este restaurante e esta mesa.</p>
        </section>
        <div className="mt-5 flex justify-center opacity-75"><Signature /></div>
      </motion.div>
    </main>
  );
}
