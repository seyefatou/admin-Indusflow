"use client";

import { useSyncExternalStore } from "react";

import { STATUS } from "./catalog";
import { demoData } from "./demo";
import { fold, isoDay, longDate } from "./format";
import type { LogKind, NewTenant, Status, SupportAccess, Tenant } from "./types";

/* Seul fichier qui lit et modifie les données. L'API de la plateforme n'existe pas
   encore : tout est gardé en mémoire et revient à zéro au rechargement. Pour brancher
   l'API, remplacer le corps de ces fonctions ; les écrans n'ont pas à changer. */

type State = ReturnType<typeof demoData>;

let state: State | null = null;
const listeners = new Set<() => void>();

const read = () => (state ??= demoData());

function write(next: Partial<State>) {
  state = { ...read(), ...next };
  listeners.forEach((l) => l());
}

/** null pendant le rendu serveur, où la date du visiteur est inconnue. */
export function usePlatform() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read, () => null);
}

function record(kind: LogKind, tenantId: string, text: string) {
  write({ log: [{ id: crypto.randomUUID(), at: new Date().toISOString(), actor: "Vous", kind, tenantId, text }, ...read().log] });
}

function patch(id: string, change: Partial<Tenant>) {
  write({ tenants: read().tenants.map((t) => (t.id === id ? { ...t, ...change } : t)) });
}

const find = (id: string) => {
  const t = read().tenants.find((x) => x.id === id);
  if (!t) throw new Error("Entreprise introuvable");
  return t;
};

/** Le code est déduit du nom, puis numéroté s'il est déjà pris. */
export function tenantCode(name: string) {
  const base = fold(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-$/, "");
  const root = base.length > 1 ? base : "entreprise";
  const taken = new Set(read().tenants.map((t) => t.code));
  let code = root;
  for (let n = 2; taken.has(code); n++) code = `${root}-${n}`;
  return code;
}

function password() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 signes, sans ceux qui se confondent
  return Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => letters[b % 32]).join("");
}

export async function createTenant(input: NewTenant) {
  const code = tenantCode(input.name);
  const tenant: Tenant = {
    id: code, code, name: input.name.trim(), sector: input.sector, city: input.city.trim(), status: "trial", offer: "Essentiel",
    dueOn: isoDay(input.trialDays), createdAt: isoDay(), sites: 0, maxSites: input.maxSites, users: 1, maxUsers: input.maxUsers, modules: ["stock"],
    admins: [{ id: `${code}-0`, name: input.adminName.trim(), email: input.adminEmail.trim().toLowerCase(), mfa: false, lastLogin: null }],
  };
  write({ tenants: [...read().tenants, tenant] });
  record("tenant", code, `Entreprise créée, essai de ${input.trialDays} jours`);
  return { tenant, password: password() };
}

export async function setModule(id: string, module: { code: string; name: string }, enabled: boolean) {
  const others = find(id).modules.filter((m) => m !== module.code);
  patch(id, { modules: enabled ? [...others, module.code] : others });
  record("module", id, `Module ${module.name} ${enabled ? "activé" : "coupé"}`);
}

export async function setStatus(id: string, status: Status) {
  patch(id, { status });
  record("subscription", id, `Statut changé : ${STATUS[status].label.toLowerCase()}`);
}

/** Prolonge depuis l'échéance, ou depuis aujourd'hui si elle est passée. */
export function renewalDate(t: Tenant, months: number) {
  const start = new Date(`${t.dueOn > isoDay() ? t.dueOn : isoDay()}T12:00:00`);
  const end = new Date(start.getFullYear(), start.getMonth() + months, 1);
  const last = new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate();
  end.setDate(Math.min(start.getDate(), last)); // 31 janvier + 1 mois : 28 février
  return isoDay(0, end);
}

export async function renew(id: string, months: number) {
  const dueOn = renewalDate(find(id), months);
  patch(id, { status: "active", dueOn });
  record("subscription", id, `Abonnement prolongé jusqu'au ${longDate(dueOn)}`);
}

export async function resetPassword(id: string, adminId: string) {
  const admin = find(id).admins.find((a) => a.id === adminId);
  record("account", id, `Mot de passe réinitialisé pour ${admin?.name}`);
  return password();
}

export async function resetMfa(id: string, adminId: string) {
  const t = find(id);
  patch(id, { admins: t.admins.map((a) => (a.id === adminId ? { ...a, mfa: false } : a)) });
  record("account", id, `Double authentification réinitialisée pour ${t.admins.find((a) => a.id === adminId)?.name}`);
}

export async function requestSupport(tenantId: string, reason: string) {
  const access: SupportAccess = { id: crypto.randomUUID(), tenantId, reason: reason.trim(), state: "pending", requestedAt: new Date().toISOString(), expiresAt: null };
  write({ support: [access, ...read().support] });
  record("support", tenantId, "Accès de support demandé");
}

export async function endSupport(id: string) {
  const access = read().support.find((s) => s.id === id);
  if (!access) return;
  const wasPending = access.state === "pending";
  write({ support: read().support.map((s) => (s.id === id ? { ...s, state: "ended", expiresAt: wasPending ? null : new Date().toISOString() } : s)) });
  record("support", access.tenantId, wasPending ? "Demande de support annulée" : "Accès de support terminé");
}
