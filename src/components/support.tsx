"use client";

import Link from "next/link";
import { useState } from "react";

import { dateTime } from "@/lib/format";
import { endSupport, usePlatform } from "@/lib/platform";
import type { SupportAccess } from "@/lib/types";

import { Badge, Button, Dialog, Empty, LinkButton, Monogram, Page, Panel, toast } from "./ui";

const states = { active: ["Ouvert", "ok"], pending: ["En attente du client", "warn"], ended: ["Terminé", "muted"] } as const;

export function Support() {
  const data = usePlatform();
  const [closing, setClosing] = useState<SupportAccess | null>(null);
  if (!data) return null;
  const list = (items: SupportAccess[], empty: string) => items.length === 0 ? <Empty title={empty} /> : (
    <ul className="divide-y divide-line border-t border-line">
      {items.map((s) => {
        const t = data.tenants.find((x) => x.id === s.tenantId);
        const [label, tone] = states[s.state];
        return (
          <li key={s.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <Monogram name={t?.name ?? "?"} />
            <div className="min-w-0 flex-1 basis-60">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><Link href={`/entreprises/${s.tenantId}`} className="text-[17px] font-semibold hover:underline">{t?.name}</Link><Badge tone={tone}>{label}</Badge></p>
              <p className="mt-1">{s.reason}</p>
              <p className="text-[15px] text-muted">Demandé le {dateTime(s.requestedAt)}{s.expiresAt && `, ${s.state === "ended" ? "fermé" : "se ferme"} le ${dateTime(s.expiresAt)}`}</p>
            </div>
            {s.state !== "ended" && <Button onClick={() => setClosing(s)}>{s.state === "active" ? "Terminer l'accès" : "Annuler la demande"}</Button>}
          </li>
        );
      })}
    </ul>
  );
  const pending = closing?.state === "pending";
  return (
    <Page title="Accès de support" intro="C'est l'entreprise qui ouvre l'accès, pour une durée limitée. Chaque action est inscrite dans son journal."
      action={<LinkButton href="/entreprises" variant="dark">Choisir une entreprise à aider</LinkButton>}>
      <div className="space-y-6">
        <Panel title="En cours">{list(data.support.filter((s) => s.state !== "ended"), "Aucun accès ouvert ni demandé")}</Panel>
        <Panel title="Terminés">{list(data.support.filter((s) => s.state === "ended"), "Aucun accès terminé")}</Panel>
      </div>
      {closing && (
        <Dialog title={pending ? "Annuler cette demande ?" : "Terminer cet accès ?"} onClose={() => setClosing(null)}>
          <p className="text-[17px] text-muted">{pending ? "L'entreprise ne pourra plus l'accepter." : "Vous ne verrez plus les données de l'entreprise. Pour y revenir, il faudra une nouvelle demande."}</p>
          <div className="flex flex-wrap justify-end gap-3"><Button onClick={() => setClosing(null)}>Garder</Button><Button variant="danger" onClick={async () => { await endSupport(closing.id); setClosing(null); toast(pending ? "Demande annulée" : "Accès terminé"); }}>{pending ? "Annuler la demande" : "Terminer l'accès"}</Button></div>
        </Dialog>
      )}
    </Page>
  );
}
