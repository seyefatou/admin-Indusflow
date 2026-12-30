"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { OFFERS, SECTORS } from "@/lib/catalog";
import { isoDay, longDate } from "@/lib/format";
import { createTenant, tenantCode } from "@/lib/platform";
import type { NewTenant, Tenant } from "@/lib/types";

import { Button, Field, LinkButton, Monogram, Page, Secret } from "./ui";

const empty: NewTenant = { name: "", sector: SECTORS[0], city: "", adminName: "", adminEmail: "", trialDays: 30, maxSites: 1, maxUsers: 10 };
type Errors = Partial<Record<keyof NewTenant, string>>;

function check(v: NewTenant): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Indiquez le nom de l'entreprise.";
  if (!v.city.trim()) e.city = "Indiquez la ville.";
  if (!v.adminName.trim()) e.adminName = "Indiquez le nom de l'administrateur.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.adminEmail.trim())) e.adminEmail = "Indiquez une adresse complète, par exemple awa@usine.sn.";
  for (const [k, max] of [["trialDays", 90], ["maxSites", 200], ["maxUsers", 5000]] as const) {
    if (!Number.isInteger(v[k]) || v[k] < 1 || v[k] > max) e[k] = `Un nombre de 1 à ${max}.`;
  }
  return e;
}

export function NewTenantForm() {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState<{ tenant: Tenant; password: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof NewTenant>(key: K, value: NewTenant[K]) => { setV((o) => ({ ...o, [key]: value })); setErrors((o) => ({ ...o, [key]: undefined })); };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const found = check(v);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    setCreated(await createTenant(v));
    window.scrollTo(0, 0);
  }

  if (created) {
    const admin = created.tenant.admins[0];
    return (
      <Page title={`${created.tenant.name} est créée`} intro={`L'essai court jusqu'au ${longDate(created.tenant.dueOn)}.`}>
        <div className="card max-w-[640px] space-y-5 p-6">
          <h2 className="text-xl font-semibold">Mot de passe provisoire de {admin.name}</h2>
          <p>Transmettez-le par un moyen sûr, avec l&apos;adresse <strong>{admin.email}</strong>. Il ne sera <strong>plus affiché</strong> ensuite.</p>
          <Secret value={created.password} />
          <div className="flex flex-wrap gap-3">
            <LinkButton variant="dark" href={`/entreprises/${created.tenant.id}`}>Ouvrir la fiche</LinkButton>
            <Button onClick={() => { setCreated(null); setV(empty); setBusy(false); }}>Créer une autre entreprise</Button>
          </div>
        </div>
      </Page>
    );
  }

  const number = (key: "trialDays" | "maxSites" | "maxUsers", label: string) => (
    <Field label={label} error={errors[key]}>{(p) => <input {...p} type="number" min={1} inputMode="numeric" className="field" value={Number.isNaN(v[key]) ? "" : v[key]} onChange={(e) => set(key, e.target.valueAsNumber)} />}</Field>
  );
  const text = (key: "name" | "city" | "adminName" | "adminEmail", label: string, hint?: string, type = "text") => (
    <Field label={label} error={errors[key]} hint={hint}>{(p) => <input {...p} type={type} maxLength={200} autoComplete="off" className="field" value={v[key]} onChange={(e) => set(key, e.target.value)} />}</Field>
  );

  return (
    <Page title="Nouvelle entreprise" intro="Une fiche, un administrateur, et l'entreprise peut commencer son essai.">
      <Link href="/entreprises" className="-mt-3 mb-4 inline-flex min-h-11 items-center gap-2 font-semibold text-petrol-700 hover:underline"><ArrowLeft className="size-4" />Retour aux entreprises</Link>
      <form noValidate onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="card divide-y divide-line">
          <fieldset className="grid gap-5 p-6 sm:grid-cols-2">
            <legend className="float-left mb-1 w-full font-display text-xl font-semibold sm:col-span-2">Entreprise</legend>
            <div className="sm:col-span-2">{text("name", "Nom", v.name.trim() ? `Code attribué automatiquement : ${tenantCode(v.name)}` : "Le code est attribué automatiquement.")}</div>
            <Field label="Secteur">{(p) => <select {...p} className="field" value={v.sector} onChange={(e) => set("sector", e.target.value)}>{SECTORS.map((s) => <option key={s}>{s}</option>)}</select>}</Field>
            {text("city", "Ville")}
          </fieldset>
          <fieldset className="grid gap-5 p-6 sm:grid-cols-2">
            <legend className="float-left mb-1 w-full font-display text-xl font-semibold sm:col-span-2">Premier administrateur</legend>
            {text("adminName", "Nom complet")}
            {text("adminEmail", "Adresse e-mail", undefined, "email")}
          </fieldset>
          <fieldset className="grid gap-5 p-6 sm:grid-cols-3">
            <legend className="float-left mb-1 w-full font-display text-xl font-semibold sm:col-span-3">Essai et limites</legend>
            {number("trialDays", "Essai, en jours")}{number("maxSites", "Sites inclus")}{number("maxUsers", "Utilisateurs inclus")}
          </fieldset>
        </div>
        <aside className="overflow-hidden rounded-2xl bg-petrol-900 text-white lg:sticky lg:top-6">
          <div className="p-6">
            <Monogram large name={v.name.trim() || "Nouvelle Entreprise"} />
            <p className="mt-4 break-words font-display text-2xl font-semibold leading-tight">{v.name.trim() || "Nouvelle entreprise"}</p>
            <dl className="mt-5 space-y-3">
              {[["Offre", `${OFFERS[0].name}, module Stocks`], ["Administrateur", v.adminName.trim() || "À préciser"], ["Fin de l'essai", !check(v).trialDays ? longDate(isoDay(v.trialDays)) : "À préciser"]].map(([k, x]) => <div key={k}><dt className="text-[15px] text-petrol-200">{k}</dt><dd className="break-words text-[17px] font-medium">{x}</dd></div>)}
            </dl>
          </div>
          <div className="bg-petrol-950 p-6"><Button type="submit" variant="primary" className="w-full" disabled={busy}>Créer l&apos;entreprise</Button></div>
        </aside>
      </form>
    </Page>
  );
}
