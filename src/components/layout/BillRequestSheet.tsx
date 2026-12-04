"use client";

import { useState } from "react";
import { Banknote, CreditCard, QrCode, HelpCircle, Check, ReceiptText } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/useTranslation";

type PaymentPreference = "cash" | "card" | "pix" | "none";

const OPTIONS: { value: PaymentPreference; icon: typeof Banknote; labelKey: string }[] = [
  { value: "card", icon: CreditCard, labelKey: "billRequest.card" },
  { value: "pix", icon: QrCode, labelKey: "billRequest.pix" },
  { value: "cash", icon: Banknote, labelKey: "billRequest.cash" },
  { value: "none", icon: HelpCircle, labelKey: "billRequest.noPreference" },
];

export function BillRequestSheet({
  isOpen,
  onClose,
  onConfirm,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (preference: PaymentPreference) => void;
  loading: boolean;
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<PaymentPreference>("none");

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={t("billRequest.title")}
      closeLabel={t("common.close")}
      footer={
        <Button variant="primary" size="lg" fullWidth loading={loading} onClick={() => onConfirm(selected)}>
          {t("billRequest.confirmAction")}
        </Button>
      }
    >
      <div className="mb-5 rounded-2xl border border-line/70 bg-stone/70 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand"><ReceiptText className="h-5 w-5" /></span>
          <div>
            <p className="font-display text-base font-semibold text-ink">Fechamento da mesa</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{t("billRequest.subtitle")}</p>
          </div>
        </div>
      </div>
      <p className="mb-2 ml-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Como prefere pagar?</p>
      <p className="mb-3 ml-1 text-[11px] leading-relaxed text-ink-faint">Sua preferência será enviada à equipe; o pagamento é finalizado presencialmente.</p>
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map(({ value, icon: Icon, labelKey }) => {
          const isSelected = selected === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setSelected(value)}
              aria-pressed={isSelected}
              className={cn(
                "relative flex min-h-[116px] flex-col items-center justify-center gap-2 rounded-2xl border px-4 py-5 text-center transition duration-200 active:scale-[0.97]",
                isSelected ? "border-brand/55 bg-brand/[0.075] shadow-lg shadow-brand/10" : "border-line/80 bg-paper/70 hover:-translate-y-0.5 hover:border-brand/30 hover:bg-white/70"
              )}
            >
              {isSelected && <span className="absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-brand text-brand-foreground"><Check className="h-3 w-3" /></span>}
              <Icon className={cn("h-5 w-5", isSelected ? "text-brand" : "text-ink-soft")} strokeWidth={1.8} />
              <span className="text-[13px] font-semibold text-ink">{t(labelKey)}</span>
              <span className="text-[10px] text-ink-faint">{value === "pix" ? "Chave ou QR Pix" : value === "card" ? "Crédito ou débito" : value === "cash" ? "Pagamento presencial" : "Combinar com a equipe"}</span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}
