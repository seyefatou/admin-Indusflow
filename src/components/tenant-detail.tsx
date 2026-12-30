"use client";

import { ArrowLeft, KeyRound, ShieldCheck, ShieldOff, Smartphone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { MODULES, STATUS } from "@/lib/catalog";
import { dateTime, dueText, longDate } from "@/lib/format";
import { resetMfa, resetPassword, setModule, setStatus, usePlatform } from "@/lib/platform";
import type { Admin, Status, Tenant } from "@/lib/types";

import { LogList } from "./log-list";
import { RenewDialog } from "./renew-dialog";
import { SupportRequestDialog } from "./support-request-dialog";
import { Badge, Button, Dialog, Empty, LinkButton, Monogram, Panel, Quota, Secret, StatusBadge, toast } from "./ui";

type Question = { kind: "module"; module: (typeof MODULES)[number]; enable: boolean } | { kind: "password"; admin: Admin } | { kind: "mfa"; admin: Admin } | { kind: "status"; status: Status };
type Ask = { kind: "renew" } | { kind: "support" } | Question;

export function TenantDetail({ id }: { id: string }) {
  const data = usePlatform();
  const [ask, setAsk] = useState<Ask | null>(null);
  if (!data) return null;
  const t = data.tenants.find((x) => x.id === id);
  if (!t) return <div className="py-16"><Empty title="Entreprise introuvable"><p>Elle a pu disparaître au rechargement de la démonstration.</p><LinkButton href="/entreprises" className="mt-4">Voir les entreprises</LinkButton></Empty></div>;
  const access = data.support.filter((s) => s.tenantId === id && s.state !== "ended");
  const log = data.log.filter((e) => e.tenantId === id);
  const close = () => setAsk(null);

  return (
    <>
      <header className="bg-petrol-900 text-white">
        <div className="mx-auto max-w-[1240px] px-4 pb-8 pt-4 sm:px-8">
          <Link href="/entreprises" className="inline-flex min-h-11 items-center gap-2 text-petrol-200 hover:text-white"><ArrowLeft className="size-4" />Entreprises</Link>
          <div className="mt-2 flex flex-wrap items-start gap-5 sm:items-center">
            <Monogram large name={t.name} />
            <div className="min-w-0 flex-1 basis-64">
              <div className="flex flex-wrap items-center gap-3"><h1 className="text-[34px] font-bold leading-tight">{t.name}</h1><StatusBadge status={t.status} /></div>
              <p className="mt-1 text-[17px] text-petrol-200">{t.city}, {t.sector.toLowerCase()}. Cliente depuis le {longDate(t.createdAt)}. Code {t.code}</p>
            </div>
            <Button variant="primary" onClick={() => setAsk({ kind: "renew" })}>{t.status === "trial" ? "Passer à l'abonnement" : "Prolonger l'abonnement"}</Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1240px] items-start gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Panel title="Modules">
            <ul className="divide-y divide-line border-t border-line">
              {MODULES.map((m) => {
                const on = t.modules.includes(m.code);
                return (
                  <li key={m.code} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="min-w-0 flex-1"><p className={`text-[17px] font-semibold ${m.ready ? "" : "text-muted"}`}>{m.name}</p><p className="text-muted">{m.description}</p></div>
                    {m.ready ? (
                      <button type="button" role="switch" aria-checked={on} aria-label={`Module ${m.name}`} onClick={() => setAsk({ kind: "module", module: m, enable: !on })} className="grid h-11 w-14 shrink-0 place-items-center">
                        <span className={`relative block h-7 w-12 rounded-full transition-colors ${on ? "bg-petrol-600" : "bg-[#9fb0af]"}`}><span className={`absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} /></span>
                      </button>
                    ) : <Badge tone="muted">À venir</Badge>}
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Administrateurs">
            <ul className="divide-y divide-line border-t border-line">
              {t.admins.map((a) => (
                <li key={a.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0"><p className="text-[17px] font-semibold">{a.name}</p><p className="break-all text-muted">{a.email}</p><p className="mt-1 text-[15px] text-muted">{a.lastLogin ? `Dernière connexion le ${dateTime(a.lastLogin)}` : "Ne s'est pas encore connecté"}</p></div>
                    <span className={`flex items-center gap-1.5 font-medium ${a.mfa ? "text-ok" : "text-signal-ink"}`}>{a.mfa ? <ShieldCheck className="size-5" aria-hidden /> : <ShieldOff className="size-5" aria-hidden />}{a.mfa ? "Double authentification active" : "Sans double authentification"}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button onClick={() => setAsk({ kind: "password", admin: a })}><KeyRound className="size-4" />Réinitialiser le mot de passe</Button>
                    {a.mfa && <Button onClick={() => setAsk({ kind: "mfa", admin: a })}><Smartphone className="size-4" />Téléphone perdu</Button>}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Historique">{log.length ? <LogList entries={log} /> : <Empty title="Aucune action pour l'instant" />}</Panel>
        </div>

        <aside className="space-y-6">
          <section className="card p-5">
            <h2 className="text-xl font-semibold">Abonnement</h2>
            <p className="mt-3 text-muted">{t.status === "trial" ? "Fin de l'essai" : "Échéance"}</p>
            <p className="font-display text-[28px] font-semibold leading-tight">{longDate(t.dueOn)}</p>
            <p className="text-muted">{dueText(t.dueOn)}, offre {t.offer}</p>
            <div className="mt-5 space-y-4"><Quota label="Sites" used={t.sites} max={t.maxSites} /><Quota label="Utilisateurs" used={t.users} max={t.maxUsers} /></div>
            <p className="mt-5 border-t border-line pt-4 text-muted">{STATUS[t.status].help}</p>
            {t.status === "active" && <Button className="mt-3 w-full" onClick={() => setAsk({ kind: "status", status: "grace" })}>Signaler un impayé</Button>}
            {t.status === "grace" && <Button className="mt-3 w-full" onClick={() => setAsk({ kind: "status", status: "readonly" })}>Passer en lecture seule</Button>}
          </section>
          <section className="card p-5">
            <h2 className="text-xl font-semibold">Accès de support</h2>
            {access.length ? access.map((s) => <div key={s.id} className="mt-3"><Badge tone={s.state === "active" ? "ok" : "warn"}>{s.state === "active" ? "Ouvert" : "En attente du client"}</Badge><p className="mt-2">{s.reason}</p>{s.expiresAt && <p className="text-muted">Se ferme le {dateTime(s.expiresAt)}</p>}<Link href="/support" className="mt-1 inline-flex min-h-11 items-center font-semibold text-petrol-700 hover:underline">Gérer les accès</Link></div>)
              : <><p className="mt-2 text-muted">Vous ne voyez pas les stocks de cette entreprise. Pour l&apos;aider, demandez-lui un accès limité dans le temps.</p><Button className="mt-4 w-full" onClick={() => setAsk({ kind: "support" })}>Demander un accès</Button></>}
          </section>
        </aside>
      </div>
      {ask?.kind === "renew" && <RenewDialog tenant={t} onClose={close} />}
      {ask?.kind === "support" && <SupportRequestDialog tenant={t} onClose={close} />}
      {ask && ask.kind !== "renew" && ask.kind !== "support" && <Confirm tenant={t} ask={ask} onClose={close} />}
    </>
  );
}

function Confirm({ tenant: t, ask, onClose }: { tenant: Tenant; ask: Question; onClose: () => void }) {
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const done = (m: string) => { onClose(); toast(m); };
  const view = ask.kind === "module" ? {
    title: ask.enable ? `Activer le module ${ask.module.name} ?` : `Couper le module ${ask.module.name} ?`, danger: !ask.enable, action: ask.enable ? "Activer le module" : "Couper le module",
    text: ask.enable ? `${t.name} retrouve ses données et ses droits tels qu'ils étaient.` : `Personne chez ${t.name} ne pourra plus l'ouvrir. Les données sont conservées et reviennent à la réactivation.`,
    run: async () => { await setModule(t.id, ask.module, ask.enable); done(ask.enable ? "Module activé" : "Module coupé"); },
  } : ask.kind === "password" ? {
    title: `Réinitialiser le mot de passe de ${ask.admin.name} ?`, danger: false, action: "Réinitialiser le mot de passe",
    text: "Ses sessions seront fermées et l'ancien mot de passe ne marchera plus. Vérifiez d'abord que la demande vient bien de cette personne.",
    run: async () => { setSecret(await resetPassword(t.id, ask.admin.id)); setBusy(false); },
  } : ask.kind === "mfa" ? {
    title: `Retirer la double authentification de ${ask.admin.name} ?`, danger: true, action: "Retirer la protection",
    text: "À faire seulement si le téléphone est perdu et que vous avez vérifié l'identité de la personne. Une nouvelle configuration lui sera demandée.",
    run: async () => { await resetMfa(t.id, ask.admin.id); done("Double authentification retirée"); },
  } : {
    title: ask.status === "readonly" ? `Passer ${t.name} en lecture seule ?` : `Signaler un impayé pour ${t.name} ?`, danger: ask.status === "readonly", action: ask.status === "readonly" ? "Passer en lecture seule" : "Ouvrir le délai de grâce",
    text: ask.status === "readonly" ? "Plus aucune saisie ne sera possible. Les données restent consultables et exportables. Prolonger l'abonnement rétablit tout." : "L'entreprise continue de travailler normalement pendant le délai de grâce.",
    run: async () => { await setStatus(t.id, ask.status); done(`Statut : ${STATUS[ask.status].label.toLowerCase()}`); },
  };
  if (secret && ask.kind === "password") return (
    <Dialog title="Nouveau mot de passe" onClose={onClose}>
      <p>Transmettez-le à {ask.admin.name} par un moyen sûr. Il ne sera <strong>plus affiché</strong> ensuite.</p>
      <Secret value={secret} />
      <div className="flex justify-end"><Button variant="dark" onClick={onClose}>J&apos;ai noté le mot de passe</Button></div>
    </Dialog>
  );
  return (
    <Dialog title={view.title} onClose={onClose}>
      <p className="text-[17px] text-muted">{view.text}</p>
      <div className="flex flex-wrap justify-end gap-3"><Button onClick={onClose}>Annuler</Button><Button variant={view.danger ? "danger" : "dark"} disabled={busy} onClick={() => { setBusy(true); void view.run(); }}>{view.action}</Button></div>
    </Dialog>
  );
}
