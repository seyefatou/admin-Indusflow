import { isoDay } from "./format";
import type { LogEntry, SupportAccess, Tenant } from "./types";

// Entreprises et personnes inventées. Les dates suivent le jour d'ouverture.

const at = (days: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const row = (
  code: string, name: string, sector: string, city: string, status: Tenant["status"], due: number, created: number,
  [sites, maxSites]: number[], [users, maxUsers]: number[], admins: [string, boolean, number | null][],
): Tenant => ({
  id: code, code, name, sector, city, status, offer: "Essentiel", dueOn: isoDay(due), createdAt: isoDay(created), sites, maxSites, users, maxUsers,
  modules: ["stock"],
  admins: admins.map(([n, mfa, last], i) => ({
    id: `${code}-${i}`, name: n, mfa, lastLogin: last === null ? null : at(last, 8 + i, 24),
    email: `${n.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, ".")}@${code}.example`,
  })),
});

export function demoData(): { tenants: Tenant[]; support: SupportAccess[]; log: LogEntry[] } {
  const tenants = [
    row("moulins-du-cap", "Moulins du Cap", "Agroalimentaire", "Dakar", "active", 74, -338, [2, 2], [18, 25], [["Awa Diop", true, -1], ["Ibrahima Sarr", true, -3]]),
    row("teranga-boissons", "Teranga Boissons", "Boissons", "Rufisque", "active", 21, -282, [1, 1], [11, 15], [["Cheikh Fall", true, -1]]),
    row("savonnerie-ndar", "Savonnerie de Ndar", "Chimie et cosmétique", "Saint-Louis", "grace", -6, -251, [1, 1], [7, 10], [["Mariama Gueye", false, -2]]),
    row("sahel-emballages", "Sahel Emballages", "Emballage", "Diamniadio", "active", 58, -190, [1, 2], [14, 15], [["Ousmane Ba", true, -1]]),
    row("atelier-keur-bois", "Atelier Keur Bois", "Bois et ameublement", "Thiès", "readonly", -34, -176, [1, 1], [4, 10], [["Fatima Ndoye", false, -19]]),
    row("fonderie-baol", "Fonderie du Baol", "Métallurgie", "Diourbel", "active", 39, -121, [1, 1], [9, 10], [["Modou Seck", true, -4]]),
    row("casamance-fruits", "Casamance Fruits", "Agroalimentaire", "Ziguinchor", "trial", 4, -26, [1, 1], [5, 10], [["Aïssatou Diatta", true, -1]]),
    row("textiles-sine", "Textiles du Sine", "Textile", "Kaolack", "trial", 17, -13, [1, 2], [3, 15], [["Pape Diouf", false, -5]]),
    row("briques-du-littoral", "Briques du Littoral", "Matériaux de construction", "Mbour", "trial", 28, -2, [0, 1], [1, 10], [["Ndèye Faye", false, null]]),
  ];
  const support: SupportAccess[] = [
    { id: "s1", tenantId: "sahel-emballages", reason: "Écart entre l'inventaire et le stock affiché", state: "active", requestedAt: at(-1, 9, 10), expiresAt: at(1, 18) },
    { id: "s2", tenantId: "textiles-sine", reason: "Aide à l'import de la liste des articles", state: "pending", requestedAt: at(-1, 15, 40), expiresAt: null },
    { id: "s3", tenantId: "moulins-du-cap", reason: "Numérotation des réceptions à vérifier", state: "ended", requestedAt: at(-23, 11), expiresAt: at(-21, 11) },
  ];
  const entry = (n: number, when: string, kind: LogEntry["kind"], tenantId: string, text: string): LogEntry => ({ id: `l${n}`, at: when, actor: "Vous", kind, tenantId, text });
  const log = [
    entry(1, at(-1, 15, 40), "support", "textiles-sine", "Accès de support demandé"),
    entry(2, at(-2, 10, 5), "tenant", "briques-du-littoral", "Entreprise créée, essai de 30 jours"),
    entry(3, at(-5, 16, 20), "account", "fonderie-baol", "Double authentification réinitialisée pour Modou Seck"),
    entry(4, at(-6, 8, 0), "subscription", "savonnerie-ndar", "Passage en délai de grâce"),
    entry(5, at(-13, 14, 30), "tenant", "textiles-sine", "Entreprise créée, essai de 30 jours"),
    entry(6, at(-19, 9, 15), "subscription", "atelier-keur-bois", "Passage en lecture seule"),
    entry(7, at(-23, 11, 0), "support", "moulins-du-cap", "Accès de support demandé"),
    entry(8, at(-26, 11, 45), "tenant", "casamance-fruits", "Entreprise créée, essai de 30 jours"),
    entry(9, at(-31, 17, 10), "account", "teranga-boissons", "Mot de passe réinitialisé pour Cheikh Fall"),
  ];
  return { tenants, support, log };
}
