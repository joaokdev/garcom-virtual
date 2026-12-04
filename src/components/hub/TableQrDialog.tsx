"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer, QrCode } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import type { RestaurantTableInfo } from "@/types";

export function TableQrDialog({ table, restaurantSlug, onClose }: {
  table: RestaurantTableInfo | null;
  restaurantSlug: string;
  onClose: () => void;
}) {
  const [qrResult, setQrResult] = useState<{ key: string; image?: string; error?: string } | null>(null);
  const key = table ? `${table.id}:${table.qrToken}:${restaurantSlug}` : "";

  useEffect(() => {
    if (!table) return;
    const appOrigin = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
    const url = new URL("/m/" + restaurantSlug + "/" + table.qrToken, appOrigin).toString();
    let active = true;
    QRCode.toDataURL(url, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: "H",
      color: { dark: "#251b16", light: "#ffffff" },
    }).then((image) => {
      if (active) setQrResult({ key, image });
    }).catch(() => {
      if (active) setQrResult({ key, error: "Não foi possível gerar o QR Code." });
    });
    return () => { active = false; };
  }, [table, restaurantSlug, key]);

  const qrImage = qrResult?.key === key ? qrResult.image ?? null : null;
  const error = qrResult?.key === key ? qrResult.error ?? null : null;

  return (
    <Dialog isOpen={Boolean(table)} onClose={onClose}>
      {table && (
        <div id="table-qr-print" className="text-center">
          <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-brand/10 text-brand"><QrCode className="h-5 w-5" /></div>
          <p className="font-display text-2xl font-semibold text-ink">{table.label}</p>
          <p className="mt-1 text-xs text-ink-soft">Aponte a câmera do tablet para abrir o acesso desta mesa.</p>
          {qrImage ? (
            <div className="mx-auto my-5 w-fit rounded-[1.6rem] border border-white/80 bg-white p-3 shadow-[0_16px_38px_rgb(56_36_20/0.14)]">
              {/* QR é gerado localmente no navegador; nenhum serviço externo recebe o link. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrImage} alt={"QR Code de acesso da " + table.label} className="h-56 w-56 rounded-xl" />
            </div>
          ) : error ? (
            <p role="alert" className="my-8 text-sm text-danger">{error}</p>
          ) : (
            <div className="mx-auto my-5 h-56 w-56 animate-pulse rounded-2xl bg-stone" aria-label="Gerando QR Code" />
          )}
          <p className="mb-5 text-[10px] leading-relaxed text-ink-faint">Depois de escanear, use o usuário e a senha definidos para esta mesa. O QR Code abre o endereço configurado para o sistema.</p>
          {qrImage && (
            <div className="grid grid-cols-2 gap-2">
              <a href={qrImage} download={"qrcode-" + table.label.toLowerCase().replace(/\s+/g, "-") + ".png"} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-paper px-3 text-sm font-semibold text-ink transition hover:bg-stone">
                <Download className="h-4 w-4" /> Baixar
              </a>
              <button type="button" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-3 text-sm font-semibold text-brand-foreground shadow-lift transition hover:brightness-105" onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> Imprimir
              </button>
            </div>
          )}
          <button type="button" onClick={onClose} className="mt-4 w-full py-2 text-xs font-semibold text-ink-faint hover:text-ink">Fechar</button>
        </div>
      )}
    </Dialog>
  );
}
