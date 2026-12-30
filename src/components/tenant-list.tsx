"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { STATUS } from "@/lib/catalog";
import { dueText, fold, longDate, plural } from "@/lib/format";
import { usePlatform } from "@/lib/platform";
import type { Status } from "@/lib/types";

import { Button, Empty, Filters, LinkButton, Monogram, Page, SearchBox, StatusBadge } from "./ui";

export function TenantList() {
  const data = usePlatform();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  if (!data) return null;
  const { tenants } = data;
  const term = fold(search.trim());
  const shown = tenants
    .filter((t) => (status === "all" || t.status === status) && fold([t.name, t.code, t.city, t.sector, ...t.admins.flatMap((a) => [a.name, a.email])].join("\n")).includes(term))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return (
    <Page title="Entreprises" intro="Chaque entreprise a ses données, ses utilisateurs et ses droits, séparés des autres."
      action={<LinkButton href="/entreprises/nouvelle" variant="primary"><Plus className="size-5" />Nouvelle entreprise</LinkButton>}>
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <Filters label="Filtrer par statut" value={status} onChange={setStatus} options={[["all", "Toutes", tenants.length], ...(["active", "trial", "grace", "readonly"] as const).map((s): [Status, string, number] => [s, STATUS[s].label, tenants.filter((t) => t.status === s).length])]} />
          <SearchBox label="Nom, ville, administrateur" value={search} onChange={setSearch} />
        </div>
        {shown.length === 0 ? <Empty title="Aucune entreprise trouvée"><p>Essayez un autre mot ou un autre statut.</p><Button className="mt-4" onClick={() => { setSearch(""); setStatus("all"); }}>Tout afficher</Button></Empty> : (
          <ul className="divide-y divide-line">
            {shown.map((t) => (
              <li key={t.id}>
                <Link href={`/entreprises/${t.id}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 px-5 py-4 hover:bg-petrol-50 lg:grid-cols-[auto_minmax(0,2.2fr)_150px_minmax(0,1.5fr)_90px_120px_20px]">
                  <Monogram name={t.name} />
                  <span className="min-w-0"><span className="block text-[17px] leading-snug lg:truncate font-semibold">{t.name}</span><span className="block text-muted lg:truncate">{t.city}, {t.sector.toLowerCase()}</span></span>
                  <span><StatusBadge status={t.status} /></span>
                  <span className="col-span-2 col-start-2 lg:col-span-1 lg:col-start-auto"><span className="block">{t.status === "trial" ? "Fin d'essai" : "Échéance"} {dueText(t.dueOn)}</span><span className="block text-[15px] text-muted">{longDate(t.dueOn)}</span></span>
                  <span className="hidden lg:block"><span className="num block font-semibold">{t.sites} sur {t.maxSites}</span><span className="text-[15px] text-muted">sites</span></span>
                  <span className="hidden lg:block"><span className="num block font-semibold">{t.users} sur {t.maxUsers}</span><span className="text-[15px] text-muted">utilisateurs</span></span>
                  <ChevronRight className="hidden size-5 text-muted lg:block" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p role="status" className="border-t border-line px-5 py-3 text-[15px] text-muted">{plural(shown.length, "entreprise affichée", "entreprises affichées")}</p>
      </div>
    </Page>
  );
}
