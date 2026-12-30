/** Date locale AAAA-MM-JJ, décalée de quelques jours. */
export function isoDay(offset = 0, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Une date seule se lit à midi : aucun fuseau ne la fait changer de jour. */
const parse = (v: string) => new Date(v.length === 10 ? `${v}T12:00:00` : v);

export const longDate = (v: string) => parse(v).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
export const shortDate = (v: string) => parse(v).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
export const dateTime = (v: string) => parse(v).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const daysUntil = (day: string) => Math.round((parse(day).getTime() - parse(isoDay()).getTime()) / 86_400_000);

export function dueText(day: string) {
  const n = daysUntil(day);
  if (n === 0) return "aujourd'hui";
  if (n === 1) return "demain";
  if (n === -1) return "hier";
  return n > 0 ? `dans ${n} jours` : `il y a ${-n} jours`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

export const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export const initials = (name: string) => name.split(/[\s'-]+/).filter((w) => w.length > 2 || /^[A-Z0-9]+$/.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || name.slice(0, 2).toUpperCase();
