"use client";

export const dynamic = "force-dynamic";

import { cloneElement, isValidElement, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, ChevronRight } from "lucide-react";
import { LogoMark } from "@/components/brand/LogoMark";
import { Button } from "@/components/ui/Button";
import { Signature } from "@/components/brand/Signature";
import { RESTAURANT_ICONS } from "@/components/brand/restaurant-icons";
import { cn } from "@/lib/utils";
import { ImageDropzone } from "@/components/admin/ImageDropzone";

const ICON_OPTIONS = [
  { key: "flame", label: "Chama" },
  { key: "leaf", label: "Folha" },
  { key: "coffee", label: "Café" },
  { key: "fish", label: "Peixe" },
  { key: "wheat", label: "Trigo" },
] as const;

type IconKey = (typeof ICON_OPTIONS)[number]["key"];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function HubPage() {
  const router = useRouter();

  const [masterPin, setMasterPin] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [tagline, setTagline] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#E05C2A");
  const [accentColor, setAccentColor] = useState("#1A4D3A");
  const [logoIcon, setLogoIcon] = useState<IconKey | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null);
  const [heroAnnouncement, setHeroAnnouncement] = useState("");
  const [tables, setTables] = useState(() => Array.from({ length: 4 }, (_, index) => ({
    label: `Mesa ${index + 1}`,
    capacity: 4,
    login: `mesa${index + 1}`,
    password: "",
  })));
  const [serviceFeePct, setServiceFeePct] = useState("10");
  const [kitchenPin, setKitchenPin] = useState("");
  const [financialPin, setFinancialPin] = useState("");
  const [adminPin, setAdminPin] = useState("");
  const [managerName, setManagerName] = useState("");
  const [managerUsername, setManagerUsername] = useState("");
  const [managerPassword, setManagerPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ slug: string; firstTableToken: string } | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugManual) setSlug(slugify(value));
  }

  async function handleSubmit() {
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          masterPin,
          name,
          slug,
          tagline,
          primaryColor,
          accentColor,
          logoIcon,
          logoUrl,
          heroImageUrl,
          heroAnnouncement,
          serviceFeePct: parseFloat(serviceFeePct) || 0,
          kitchenPin,
          financialPin,
          adminPin,
          tables,
          managerName,
          managerUsername,
          managerPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message ?? data.error ?? "Erro ao criar restaurante.");
        return;
      }
      setCreated({ slug: data.slug, firstTableToken: data.firstTableToken });
    } finally {
      setSaving(false);
    }
  }

  if (created) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-stone px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm space-y-6 text-center"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
            <Check className="h-8 w-8" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">Restaurante criado!</h1>
            <p className="mt-1.5 text-sm text-ink-soft">
              O restaurante <strong>{name}</strong> está pronto com {tables.length} mesas configuradas e acessos individuais.
            </p>
              <p className="mt-3 rounded-xl bg-paper px-3.5 py-2.5 text-xs text-ink-soft">
                Acesso administrativo: <strong className="text-ink">{managerUsername}</strong>. Use a senha definida para entrar no painel.
              </p>
          </div>

          <div className="overflow-hidden rounded-[var(--radius-lg)] bg-paper shadow-[var(--shadow-card)] text-left">
            {[
              { label: "Cardápio da primeira mesa", href: `/m/${created.slug}/${created.firstTableToken}` },
              { label: "Gestão de Produtos", href: `/admin/${created.slug}` },
              { label: "Cozinha", href: `/cozinha/${created.slug}` },
              { label: "Garçom", href: `/garcom/${created.slug}` },
              { label: "Financeiro", href: `/financeiro/${created.slug}` },
            ].map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="flex items-center justify-between border-b border-line px-5 py-3.5 last:border-0 hover:bg-stone transition"
              >
                <span className="text-sm font-medium text-ink">{label}</span>
                <ChevronRight className="h-4 w-4 text-ink-faint" />
              </a>
            ))}
          </div>

          <Button variant="secondary" size="md" fullWidth onClick={() => router.push("/")}>
            Voltar ao início
          </Button>
          <Signature />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone">
      <div className="mx-auto max-w-xl px-6 py-12 space-y-8">
        <div className="space-y-2 text-center">
          <LogoMark className="mx-auto h-7 w-7 text-ink-faint" />
          <h1 className="font-display text-2xl font-bold text-ink">Novo Restaurante</h1>
          <p className="text-sm text-ink-soft">
            Preencha as informações abaixo para criar um novo restaurante na plataforma Quizio.
          </p>
        </div>

        {error && (
          <div className="rounded-[var(--radius-lg)] bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
            {error}
          </div>
        )}

        <div className="space-y-5">
          {/* Master PIN */}
          <Section title="Acesso">
            <Field label="Senha mestra da plataforma">
              <input
                type="password"
                value={masterPin}
                onChange={(e) => setMasterPin(e.target.value)}
                minLength={16}
                maxLength={256}
                autoComplete="current-password"
                placeholder="Mínimo de 16 caracteres"
                className={input()}
              />
              {process.env.NODE_ENV !== "production" && (
              <p className="text-xs text-ink-faint">Configure HUB_MASTER_PIN no servidor. Use pelo menos 16 caracteres.</p>
              )}
            </Field>
          </Section>

          {/* Identidade */}
          <Section title="Identidade">
            <Field label="Nome do restaurante">
              <input value={name} onChange={(e) => handleNameChange(e.target.value)} placeholder="Ex.: Sabor & Brasa" className={input()} />
            </Field>
            <Field label="Slug (URL)">
              <input
                value={slug}
                onChange={(e) => { setSlugManual(true); setSlug(slugify(e.target.value)); }}
                placeholder="sabor-brasa"
                className={cn(input(), "font-mono text-sm")}
              />
              <p className="text-xs text-ink-faint">Será usado em: /m/<strong>{slug || "slug"}</strong>/...</p>
            </Field>
            <Field label="Tagline (opcional)">
              <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Uma frase curta sobre o restaurante" className={input()} />
            </Field>
          </Section>

          {/* Visual */}
          <Section title="Identidade Visual">
            <Field label="Logo do restaurante">
              <ImageDropzone value={logoUrl} onChange={setLogoUrl} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cor principal">
                <div className="flex items-center gap-2">
                  <input type="color" aria-label="Seletor da cor principal" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-10 w-10 cursor-pointer rounded-[var(--radius-md)] border border-line bg-paper p-0.5" />
                  <input aria-label="Valor hexadecimal da cor principal" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className={cn(input(), "font-mono text-sm flex-1")} />
                </div>
              </Field>
              <Field label="Cor de destaque">
                <div className="flex items-center gap-2">
                  <input type="color" aria-label="Seletor da cor de destaque" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-10 w-10 cursor-pointer rounded-[var(--radius-md)] border border-line bg-paper p-0.5" />
                  <input aria-label="Valor hexadecimal da cor de destaque" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className={cn(input(), "font-mono text-sm flex-1")} />
                </div>
              </Field>
            </div>

            <Field label="Ícone de marca">
              <div className="flex flex-wrap gap-2">
                {ICON_OPTIONS.map(({ key, label }) => {
                  const Icon = RESTAURANT_ICONS[key]!;
                  const isSelected = logoIcon === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setLogoIcon(isSelected ? null : key)}
                      style={isSelected ? { background: primaryColor, color: "#fff" } : {}}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-[var(--radius-lg)] border px-4 py-3 transition active:scale-95",
                        isSelected ? "border-transparent" : "border-line bg-paper hover:border-ink-faint"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-[11px] font-semibold">{label}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-pressed={logoIcon === null}
                  onClick={() => setLogoIcon(null)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-[var(--radius-lg)] border px-4 py-3 transition active:scale-95",
                    logoIcon === null ? "border-ink bg-stone" : "border-line bg-paper hover:border-ink-faint"
                  )}
                >
                  <span className="text-lg font-bold text-ink">{name.charAt(0).toUpperCase() || "A"}</span>
                  <span className="text-[11px] font-semibold text-ink-soft">Monograma</span>
                </button>
              </div>
            </Field>
          </Section>

          <Section title="Destaque no tablet">
            <Field label="Imagem da campanha">
              <ImageDropzone value={heroImageUrl} onChange={setHeroImageUrl} />
            </Field>
            <Field label="Texto de destaque (opcional)">
              <input value={heroAnnouncement} onChange={(event) => setHeroAnnouncement(event.target.value)} maxLength={180} placeholder="Ex.: Menu especial de outono" className={input()} />
            </Field>
            <p className="text-xs leading-relaxed text-ink-faint">A imagem aparece na abertura do cardápio de cada mesa e pode ser trocada depois no painel do restaurante.</p>
          </Section>

          <Section title="Mesas e acessos">
            <p className="-mt-1 text-xs leading-relaxed text-ink-faint">Cada mesa terá um usuário e uma senha próprios para liberar o cardápio no tablet.</p>
            <div className="space-y-4">
              {tables.map((table, index) => (
                <div key={index} className="grid grid-cols-2 gap-2.5 rounded-2xl border border-line bg-stone/70 p-3">
                  <input aria-label={`Nome da mesa ${index + 1}`} value={table.label} onChange={(event) => setTables((prev) => prev.map((row, rowIndex) => rowIndex === index ? { ...row, label: event.target.value } : row))} placeholder="Mesa 1" className={input()} />
                  <input aria-label={`Lugares da mesa ${index + 1}`} type="number" min={1} max={50} value={table.capacity} onChange={(event) => setTables((prev) => prev.map((row, rowIndex) => rowIndex === index ? { ...row, capacity: Number(event.target.value) } : row))} className={cn(input(), "font-mono")} />
                  <input aria-label={`Usuário da mesa ${index + 1}`} value={table.login} onChange={(event) => setTables((prev) => prev.map((row, rowIndex) => rowIndex === index ? { ...row, login: event.target.value } : row))} autoCapitalize="none" placeholder="Usuário" className={input()} />
                  <input aria-label={`Senha da mesa ${index + 1}`} type="password" value={table.password} onChange={(event) => setTables((prev) => prev.map((row, rowIndex) => rowIndex === index ? { ...row, password: event.target.value } : row))} autoComplete="new-password" placeholder="Senha (8+ caracteres)" className={input()} />
                </div>
              ))}
            </div>
            <Button variant="secondary" size="md" onClick={() => setTables((prev) => [...prev, { label: `Mesa ${prev.length + 1}`, capacity: 4, login: `mesa${prev.length + 1}`, password: "" }])}>Adicionar mesa</Button>
          </Section>

          <Section title="Administrador do restaurante">
            <p className="-mt-1 text-xs leading-relaxed text-ink-faint">Esse usuário acessa o painel para administrar mesas, credenciais, logo e campanhas depois da criação.</p>
            <Field label="Nome do responsável">
              <input value={managerName} onChange={(event) => setManagerName(event.target.value)} autoComplete="name" placeholder="Nome do gerente" className={input()} />
            </Field>
            <Field label="Usuário de acesso">
              <input value={managerUsername} onChange={(event) => setManagerUsername(event.target.value)} autoCapitalize="none" autoComplete="username" placeholder="ex.: gerente.restaurante" className={input()} />
            </Field>
            <Field label="Senha de acesso (mínimo 10 caracteres)">
              <input type="password" value={managerPassword} onChange={(event) => setManagerPassword(event.target.value)} autoComplete="new-password" minLength={10} className={input()} />
            </Field>
          </Section>

          {/* Configurações */}
          <Section title="Configurações">
            <Field label="Taxa de serviço (%)">
              <input type="number" min="0" max="30" step="0.5" value={serviceFeePct} onChange={(e) => setServiceFeePct(e.target.value)} className={cn(input(), "font-mono w-32")} />
            </Field>
          </Section>

          {/* PINs */}
          <Section title="PINs de Acesso">
            <div className="grid grid-cols-3 gap-3">
              <Field label="Cozinha / Garçom">
                <input type="password" value={kitchenPin} onChange={(e) => setKitchenPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} autoComplete="new-password" className={cn(input(), "font-mono text-center text-lg tracking-widest")} />
              </Field>
              <Field label="Financeiro">
                <input type="password" value={financialPin} onChange={(e) => setFinancialPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} autoComplete="new-password" className={cn(input(), "font-mono text-center text-lg tracking-widest")} />
              </Field>
              <Field label="Gestão">
                <input type="password" value={adminPin} onChange={(e) => setAdminPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} autoComplete="new-password" className={cn(input(), "font-mono text-center text-lg tracking-widest")} />
              </Field>
            </div>
          </Section>
          <p className="-mt-3 text-xs text-ink-faint">Defina exatamente 6 dígitos para cada PIN. Os PINs não são preenchidos automaticamente.</p>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={saving}
            disabled={!name.trim() || !slug.trim() || masterPin.length < 16 || kitchenPin.length !== 6 || financialPin.length !== 6 || adminPin.length !== 6 || tables.some((table) => !table.label.trim() || table.login.trim().length < 3 || table.password.length < 8) || managerName.trim().length < 2 || managerUsername.trim().length < 3 || managerPassword.length < 10}
            onClick={handleSubmit}
          >
            Criar restaurante
          </Button>

          <Signature />
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] bg-paper shadow-[var(--shadow-card)]">
      <div className="border-b border-line px-5 py-3.5">
        <h2 className="text-[12px] font-bold uppercase tracking-widest text-ink-faint">{title}</h2>
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const id = useId();
  const isInput = isValidElement(children) && children.type === "input";
  return (
    <div className="space-y-1.5">
      {isInput
        ? <label htmlFor={id} className="text-sm font-semibold text-ink">{label}</label>
        : <span id={id} className="text-sm font-semibold text-ink">{label}</span>}
      {isInput
        ? cloneElement(children as React.ReactElement<{ id?: string }>, { id })
        : <div role="group" aria-labelledby={id}>{children}</div>}
    </div>
  );
}

function input() {
  return "w-full rounded-[var(--radius-lg)] border border-line bg-stone px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-ink/40 focus:outline-none transition-colors";
}
