export type Status = "trial" | "active" | "grace" | "readonly";

export type Admin = { id: string; name: string; email: string; mfa: boolean; lastLogin: string | null };

export type Tenant = {
  id: string;
  code: string;
  name: string;
  sector: string;
  city: string;
  status: Status;
  offer: string;
  dueOn: string; // fin d'essai ou échéance d'abonnement, AAAA-MM-JJ
  createdAt: string;
  sites: number;
  maxSites: number;
  users: number;
  maxUsers: number;
  modules: string[];
  admins: Admin[];
};

export type SupportAccess = {
  id: string;
  tenantId: string;
  reason: string;
  state: "pending" | "active" | "ended";
  requestedAt: string;
  expiresAt: string | null;
};

export type LogKind = "tenant" | "module" | "account" | "subscription" | "support";
export type LogEntry = { id: string; at: string; actor: string; kind: LogKind; tenantId: string; text: string };

export type NewTenant = {
  name: string; sector: string; city: string; adminName: string; adminEmail: string;
  trialDays: number; maxSites: number; maxUsers: number;
};
