import { Blocks, Building2, CalendarClock, KeyRound, LifeBuoy } from "lucide-react";
import Link from "next/link";

import { dateTime } from "@/lib/format";
import type { LogEntry, LogKind, Tenant } from "@/lib/types";

const icons: Record<LogKind, typeof Building2> = { tenant: Building2, module: Blocks, account: KeyRound, subscription: CalendarClock, support: LifeBuoy };

export function LogList({ entries, tenants }: { entries: LogEntry[]; tenants?: Tenant[] }) {
  return (
    <ul className="divide-y divide-line border-t border-line">
      {entries.map((e) => {
        const Icon = icons[e.kind];
        const tenant = tenants?.find((t) => t.id === e.tenantId);
        return (
          <li key={e.id} className="flex items-start gap-3.5 px-5 py-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-[9px] bg-petrol-50 text-petrol-700"><Icon className="size-5" aria-hidden /></span>
            <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
              <p><span className="font-medium">{e.text}</span>{tenant && <><span className="text-muted"> · </span><Link href={`/entreprises/${tenant.id}`} className="text-petrol-700 hover:underline">{tenant.name}</Link></>}</p>
              <p className="shrink-0 text-[15px] text-muted">{e.actor}, <time dateTime={e.at}>{dateTime(e.at)}</time></p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
