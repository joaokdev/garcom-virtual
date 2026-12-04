import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/user-auth";
import { listActiveRestaurants } from "@/lib/db/repositories/restaurants";
import { RestaurantMark } from "@/components/brand/RestaurantMark";
import { Wordmark } from "@/components/brand/Wordmark";
import { Signature } from "@/components/brand/Signature";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { ChefHat, LayoutGrid, Plus, Store, Wallet } from "lucide-react";
import { AppearanceButton } from "@/components/layout/AppearanceButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "superadmin") redirect(`/r/${user.restaurantId}`);

  const restaurants = await listActiveRestaurants();

  return (
    <div className="ambient-light min-h-screen bg-stone">
      <header className="liquid-glass sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Wordmark iconClassName="h-7 w-7" textClassName="text-xl" />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-ink-soft sm:inline">{user.displayName}</span>
            <AppearanceButton />
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-7 px-5 py-8 sm:px-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Administração da plataforma</p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Seus restaurantes</h1>
          </div>
          <Link
            href="/hub"
            className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground transition hover:brightness-105 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Novo restaurante
          </Link>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          {restaurants.map((r) => (
            <div
              key={r.id}
              className="group overflow-hidden rounded-[1.6rem] border border-line/70 bg-paper/90 shadow-[var(--shadow-card)] transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
              style={{ "--brand": r.primaryColor } as React.CSSProperties}
            >
              <div className="flex items-center gap-4 border-b border-line p-4">
                <RestaurantMark name={r.name} logoIcon={r.logoIcon} logoUrl={r.logoUrl} size="md" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-bold text-ink">{r.name}</h2>
                  {r.tagline && <p className="text-sm text-ink-soft">{r.tagline}</p>}
                  <p className="font-mono text-[11px] text-ink-faint">/{r.slug}</p>
                </div>
                <Link
                  href={`/r/${r.id}`}
                  className="rounded-[var(--radius-md)] border border-line px-3.5 py-2 text-sm font-semibold text-ink transition hover:bg-stone active:scale-95"
                >
                  Gerenciar
                </Link>
              </div>

              <div className="grid grid-cols-4 divide-x divide-line">
                {[
                  { label: "Produtos", icon: Store, href: `/admin/${r.slug}` },
                  { label: "Cozinha", icon: ChefHat, href: `/cozinha/${r.slug}` },
                  { label: "Garçom", icon: LayoutGrid, href: `/garcom/${r.slug}` },
                  { label: "Financeiro", icon: Wallet, href: `/financeiro/${r.slug}` },
                ].map(({ label, icon: Icon, href }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex flex-col items-center gap-1 py-3 text-ink-faint transition hover:bg-stone hover:text-ink"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-[11px] font-semibold">{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}

          {restaurants.length === 0 && (
            <div className="rounded-[var(--radius-lg)] bg-paper p-10 text-center shadow-[var(--shadow-card)]">
              <p className="text-sm text-ink-soft">Nenhum restaurante. Clique em &ldquo;Novo restaurante&rdquo; para começar.</p>
            </div>
          )}
        </div>

        <Signature />
      </div>
    </div>
  );
}
