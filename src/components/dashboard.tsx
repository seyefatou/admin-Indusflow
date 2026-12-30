"use client";

import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";

import { STATUS } from "@/lib/catalog";
import { daysUntil, dueText, plural, shortDate } from "@/lib/format";
import { usePlatform } from "@/lib/platform";
import type { Status, SupportAccess, Tenant } from "@/lib/types";

import { LogList } from "./log-list";
import { Badge, Empty, LinkButton, Monogram, Page, Panel } from "./ui";

const order: Status[] = ["active", "trial", "grace", "readonly"];

export function Dashboard() {
  const data = usePlatform();
  if (!data) return null;
  const { tenants, support, log } = data;
  return (
    <Page title="Tableau de bord" action={<LinkButton href="/entreprises/nouvelle" variant="primary"><Plus className="size-5" />Nouvelle entreprise</LinkButton>}>
      <section className="grid gap-8 rounded-2xl bg-petrol-900 p-6 text-white sm:p-8 xl:grid-cols-[300px_1fr] xl:gap-12">
        <div className="min-w-0">
          <p className="num text-[84px] font-bold leading-[0.85]">{tenants.length}</p>
          <p className="mt-3 text-xl font-medium">entreprises clientes</p>
          <div className="mt-6 flex h-3 gap-1" aria-hidden>
            {order.map((s) => ({ s, n: tenants.filter((t) => t.status === s).length })).filter((x) => x.n).map(({ s, n }) => <span key={s} style={{ flexGrow: n, background: STATUS[s].bar }} className="rounded-full" />)}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 xl:grid-cols-1">
            {order.map((s) => (
              <li key={s} className="flex items-center gap-2.5 text-[17px]"><span className="size-2.5 rounded-full" style={{ background: STATUS[s].bar }} /><span className="num w-5 text-right font-semibold">{tenants.filter((t) => t.status === s).length}</span><span className="text-petrol-100">{STATUS[s].plural}</span></li>
            ))}
          </ul>
        </div>
        <Horizon tenants={tenants} />
      </section>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_1fr]">
        <Todo tenants={tenants} support={support} />
        <Growth tenants={tenants} />
      </div>
      <Panel className="mt-6" title="Dernières actions" action={<Link href="/journal" className="flex min-h-11 items-center gap-1.5 font-semibold text-petrol-700 hover:underline">Tout le journal<ArrowRight className="size-4" /></Link>}>
        <LogList entries={log.slice(0, 5)} tenants={tenants} />
      </Panel>
    </Page>
  );
}

const SPAN = 90;
const LABEL = 34; // largeur d'une étiquette, en % de la ligne de temps

/** Les échéances des 90 prochains jours, posées sur une même ligne de temps. */
function Horizon({ tenants }: { tenants: Tenant[] }) {
  const next = tenants.map((t) => ({ t, n: daysUntil(t.dueOn) })).filter((x) => x.n >= 0 && x.n <= SPAN).sort((a, b) => a.n - b.n);
  // Une étiquette s'écrit à droite de son repère, dans la rangée la plus haute où ce
  // repère ne traverse aucune étiquette placée plus bas.
  const ends: number[] = [];
  const placed = next.slice(0, 8).map(({ t, n }) => {
    const x = (n / SPAN) * 100;
    let lane = ends.length;
    while (lane > 0 && ends[lane - 1] <= x) lane--;
    ends[lane] = x + LABEL;
    return { t, x, lane };
  });
  return (
    <div className="flex min-w-0 flex-col">
      <h2 className="text-xl font-semibold">Échéances des 90 prochains jours</h2>
      {next.length === 0 && <p className="mt-4 text-petrol-200">Aucune échéance dans cette période.</p>}
      <div className="relative mr-[170px] mt-5 hidden flex-1 md:block" style={{ minHeight: Math.max(4, ends.length) * 58 + 44 }}>
        {[0, 30, 60, 90].map((d) => (
          <div key={d} className="absolute inset-y-0" style={{ left: `${(d / SPAN) * 100}%` }}>
            <span className="absolute bottom-8 top-0 border-l border-dashed border-petrol-700" />
            <span className={`absolute bottom-0 whitespace-nowrap text-[15px] text-petrol-200 ${d === 0 ? "" : d === SPAN ? "-translate-x-full" : "-translate-x-1/2"}`}>{d === 0 ? "Aujourd'hui" : `${d} jours`}</span>
          </div>
        ))}
        <span className="absolute inset-x-0 bottom-8 h-1 rounded-full bg-petrol-700" />
        {placed.map(({ t, x, lane }) => (
          <Link key={t.id} href={`/entreprises/${t.id}`} className="group absolute bottom-[34px]" style={{ left: `${x}%`, top: lane * 58 }}>
            <span className="absolute inset-y-0 border-l-2" style={{ borderColor: STATUS[t.status].bar }} />
            <span className="absolute left-0 top-0 whitespace-nowrap px-2.5 leading-tight">
              <span className="block text-[17px] font-semibold group-hover:underline">{t.name}</span>
              <span className="block text-[15px] text-petrol-200">{t.status === "trial" ? "Fin d'essai" : "Abonnement"}, {shortDate(t.dueOn)}</span>
            </span>
          </Link>
        ))}
      </div>
      <ul className="mt-3 divide-y divide-petrol-800 md:hidden">
        {next.map(({ t }) => <li key={t.id}><Link href={`/entreprises/${t.id}`} className="flex min-h-14 items-center justify-between gap-4 py-2"><span className="flex min-w-0 items-center gap-2.5"><span className="size-2.5 shrink-0 rounded-full" style={{ background: STATUS[t.status].bar }} /><span className="truncate text-[17px] font-medium">{t.name}</span></span><span className="shrink-0 text-petrol-200">{dueText(t.dueOn)}</span></Link></li>)}
      </ul>
    </div>
  );
}

function Todo({ tenants, support }: { tenants: Tenant[]; support: SupportAccess[] }) {
  const tasks = [
    ...tenants.filter((t) => t.status === "grace").map((t) => ({ t, rank: 0, tone: "warn" as const, tag: "Paiement", text: `Échéance passée ${dueText(t.dueOn)}. Relancer, puis décider de la lecture seule.` })),
    ...tenants.filter((t) => t.status === "trial" && daysUntil(t.dueOn) <= 7).map((t) => ({ t, rank: 1, tone: "info" as const, tag: "Fin d'essai", text: `L'essai se termine ${dueText(t.dueOn)}. Proposer l'abonnement.` })),
    ...tenants.filter((t) => t.users >= t.maxUsers || (t.sites >= t.maxSites && t.maxSites > 1)).map((t) => ({ t, rank: 2, tone: "muted" as const, tag: "Limite", text: "Toutes les places de l'abonnement sont prises." })),
    ...tenants.filter((t) => t.admins.every((a) => !a.lastLogin)).map((t) => ({ t, rank: 3, tone: "muted" as const, tag: "Démarrage", text: "L'administrateur ne s'est pas encore connecté." })),
    ...support.filter((s) => s.state === "active").flatMap((s) => tenants.filter((t) => t.id === s.tenantId).map((t) => ({ t, rank: 4, tone: "ok" as const, tag: "Support", text: `Accès ouvert : ${s.reason.toLowerCase()}.` }))),
  ].sort((a, b) => a.rank - b.rank);
  return (
    <Panel title="À traiter" action={<span className="num text-muted">{plural(tasks.length, "point")}</span>}>
      {tasks.length === 0 ? <Empty title="Rien à traiter">Les retards, fins d&apos;essai et limites atteintes apparaîtront ici.</Empty> : (
        <ul className="divide-y divide-line border-t border-line">
          {tasks.map(({ t, tone, tag, text }) => (
            <li key={tag + t.id}>
              <Link href={`/entreprises/${t.id}`} className="flex items-start gap-3.5 px-5 py-3.5 hover:bg-petrol-50">
                <Monogram name={t.name} />
                <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="text-[17px] font-semibold">{t.name}</span><Badge tone={tone}>{tag}</Badge></span><span className="mt-0.5 block text-muted">{text}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/** Nombre d'entreprises à la fin de chacun des douze derniers mois. */
function Growth({ tenants }: { tenants: Tenant[] }) {
  const now = new Date();
  const months = Array.from({ length: 12 }, (_, i) => {
    const first = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const end = new Date(first.getFullYear(), first.getMonth() + 1, 1);
    return { first, count: tenants.filter((t) => new Date(`${t.createdAt}T12:00:00`) < end).length };
  });
  const max = Math.max(...months.map((m) => m.count), 1);
  const gained = months[11].count - months[0].count;
  return (
    <Panel title="Entreprises clientes sur un an" className="flex flex-col">
      <p className="px-5 text-muted">{gained > 0 ? `${plural(gained, "entreprise")} de plus en onze mois` : "Nombre stable sur la période"}</p>
      <div className="flex min-h-[260px] flex-1 items-stretch gap-1.5 px-5 pb-5 pt-4 sm:gap-2.5">
        {months.map(({ first, count }, i) => (
          <div key={first.getTime()} className="flex min-w-0 flex-1 flex-col items-center">
            <div className="flex w-full flex-1 flex-col items-center justify-end">
              <span className={`num mb-1 font-semibold ${i === 11 ? "text-ink" : "text-muted"}`}>{count}</span>
              <div className={`w-full rounded-t-[5px] ${i === 11 ? "bg-signal" : "bg-petrol-600"}`} style={{ height: `${(count / max) * 78}%`, minHeight: count ? 4 : 0 }} />
            </div>
            <span className="mt-2 text-sm text-muted" title={first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}><span className="sm:hidden">{first.toLocaleDateString("fr-FR", { month: "narrow" })}</span><span className="hidden sm:inline">{first.toLocaleDateString("fr-FR", { month: "short" }).slice(0, 4).replace(".", "")}</span></span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
