"use client";

import { useState } from "react";

import { LOG_KINDS } from "@/lib/catalog";
import { fold, plural } from "@/lib/format";
import { usePlatform } from "@/lib/platform";
import type { LogKind } from "@/lib/types";

import { LogList } from "./log-list";
import { Empty, Filters, Page, SearchBox } from "./ui";

export function Journal() {
  const data = usePlatform();
  const [kind, setKind] = useState<LogKind | "all">("all");
  const [search, setSearch] = useState("");
  if (!data) return null;
  const names = new Map(data.tenants.map((t) => [t.id, t.name]));
  const shown = data.log.filter((e) => (kind === "all" || e.kind === kind) && fold(`${e.text}\n${names.get(e.tenantId)}\n${e.actor}`).includes(fold(search.trim())));
  return (
    <Page title="Journal" intro="Tout ce que l'équipe de la plateforme a fait, du plus récent au plus ancien.">
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <Filters label="Filtrer par type" value={kind} onChange={setKind} options={[["all", "Tout"], ...(Object.entries(LOG_KINDS) as [LogKind, string][])]} />
          <SearchBox label="Action ou entreprise" value={search} onChange={setSearch} />
        </div>
        {shown.length ? <LogList entries={shown} tenants={data.tenants} /> : <Empty title="Aucune action trouvée">Essayez un autre mot ou un autre type.</Empty>}
        <p role="status" className="border-t border-line px-5 py-3 text-[15px] text-muted">{plural(shown.length, "action")}</p>
      </div>
    </Page>
  );
}
