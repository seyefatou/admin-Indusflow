"use client";

import Link from "next/link";
import { useState } from "react";

import { OFFERS, STATUS } from "@/lib/catalog";
import { dueText, longDate } from "@/lib/format";
import { usePlatform } from "@/lib/platform";
import type { Status, Tenant } from "@/lib/types";

import { RenewDialog } from "./renew-dialog";
import { Badge, Button, Monogram, Page } from "./ui";

const steps: Status[] = ["trial", "active", "grace", "readonly"];

export function Subscriptions() {
  const data = usePlatform();
  const [chosen, setChosen] = useState<Tenant | null>(null);
  if (!data) return null;
  return (
    <Page title="Abonnements" intro="De l'essai à l'abonnement. En cas d'impayé : un délai de grâce, puis la lecture seule, sans jamais perdre de données.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {steps.map((s) => {
          const list = data.tenants.filter((t) => t.status === s).sort((a, b) => a.dueOn.localeCompare(b.dueOn));
          return (
            <section key={s} className="flex min-w-0 flex-col rounded-2xl bg-petrol-100/70 p-3">
              <div className="mb-3 rounded-xl bg-petrol-900 p-4 text-white"><div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2.5 text-xl font-semibold"><span className="size-3 rounded-full" style={{ background: STATUS[s].bar }} />{STATUS[s].label}</h2><span className="num text-2xl font-bold">{list.length}</span></div><p className="mt-1 text-[15px] leading-snug text-petrol-200">{STATUS[s].help}</p></div>
              <ul className="space-y-3">
                {list.map((t) => (
                  <li key={t.id} className="card p-4">
                    <Link href={`/entreprises/${t.id}`} className="flex items-center gap-3 hover:underline"><Monogram name={t.name} /><span className="min-w-0 text-[17px] font-semibold leading-tight">{t.name}</span></Link>
                    <p className="mt-3 font-medium">{s === "trial" ? "Fin d'essai" : "Échéance"} {dueText(t.dueOn)}</p><p className="text-[15px] text-muted">{longDate(t.dueOn)}</p>
                    <Button className="mt-3 w-full" variant={s === "grace" || s === "readonly" ? "primary" : "plain"} onClick={() => setChosen(t)}>{s === "trial" ? "Passer à l'abonnement" : s === "active" ? "Prolonger" : "Paiement reçu"}</Button>
                  </li>
                ))}
                {!list.length && <li className="px-2 py-6 text-center text-muted">Aucune entreprise</li>}
              </ul>
            </section>
          );
        })}
      </div>
      <h2 className="mb-1 mt-10 text-2xl font-semibold">Offres</h2>
      <p className="mb-4 text-muted">Une offre se vend une fois ses modules livrés. Les prix restent à fixer.</p>
      <div className="card divide-y divide-line">
        {OFFERS.map((o) => <div key={o.name} className="grid items-center gap-x-6 gap-y-1 px-5 py-4 md:grid-cols-[180px_minmax(0,1fr)_minmax(0,1.6fr)_120px]"><p className="font-display text-xl font-semibold">{o.name}</p><p>{o.target}</p><p className="text-muted">{o.content}</p><span className="mt-2 md:mt-0"><Badge tone={o.ready ? "ok" : "muted"}>{o.ready ? "En vente" : "À venir"}</Badge></span></div>)}
      </div>
      {chosen && <RenewDialog tenant={chosen} onClose={() => setChosen(null)} />}
    </Page>
  );
}
