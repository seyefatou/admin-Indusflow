import type { LogKind, Status } from "./types";

export const STATUS: Record<Status, { label: string; plural: string; tone: Tone; bar: string; help: string }> = {
  active: { label: "Active", plural: "actives", tone: "ok", bar: "#7fd6a8", help: "Abonnement à jour." },
  trial: { label: "En essai", plural: "en essai", tone: "info", bar: "#a9d3d5", help: "Accès complet jusqu'à la fin de l'essai." },
  grace: { label: "Délai de grâce", plural: "en délai de grâce", tone: "warn", bar: "#ffc629", help: "Paiement en retard. L'entreprise travaille encore normalement." },
  readonly: { label: "Lecture seule", plural: "en lecture seule", tone: "danger", bar: "#ff8a73", help: "Les données restent consultables et exportables, sans nouvelle saisie." },
};

export type Tone = "ok" | "info" | "warn" | "danger" | "muted";

/** Seul le module livré peut être activé ; les autres sont annoncés sans date. */
export const MODULES = [
  { code: "stock", name: "Stocks", description: "Mouvements, réceptions, transferts, inventaires, lots et alertes", ready: true },
  { code: "purchasing", name: "Achats", description: "Demandes, commandes et suivi des fournisseurs", ready: false },
  { code: "production", name: "Production", description: "Nomenclatures, ordres de fabrication et consommations", ready: false },
  { code: "quality", name: "Qualité", description: "Contrôles, non-conformités et libération des lots", ready: false },
  { code: "maintenance", name: "Maintenance", description: "Équipements, interventions et pièces de rechange", ready: false },
  { code: "logistics", name: "Logistique", description: "Expéditions, tournées et livraisons", ready: false },
];

export const OFFERS = [
  { name: "Essentiel", target: "PME avec un site", content: "Socle, stocks, lots, import et rapports", ready: true },
  { name: "Professionnel", target: "Entreprise à plusieurs sites", content: "Essentiel, achats, production, qualité et API", ready: false },
  { name: "Entreprise", target: "Groupe ou secteur exigeant", content: "Tous les modules, connexion unique et support renforcé", ready: false },
];

export const LOG_KINDS: Record<LogKind, string> = {
  tenant: "Entreprises", module: "Modules", account: "Comptes", subscription: "Abonnements", support: "Support",
};

export const SECTORS = ["Agroalimentaire", "Boissons", "Bois et ameublement", "Chimie et cosmétique", "Emballage", "Matériaux de construction", "Métallurgie", "Pharmacie", "Textile", "Autre"];
