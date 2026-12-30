"use client";

import { Check, Copy, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";

import { STATUS, type Tone } from "@/lib/catalog";
import { initials } from "@/lib/format";
import type { Status } from "@/lib/types";

const tones: Record<Tone, string> = {
  ok: "bg-ok-soft text-ok", info: "bg-petrol-100 text-petrol-800", warn: "bg-signal-soft text-signal-ink",
  danger: "bg-danger-soft text-danger", muted: "bg-ground text-muted",
};

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-medium ${tones[tone]}`}><span className="size-1.5 rounded-full bg-current" />{children}</span>;
}

export const StatusBadge = ({ status }: { status: Status }) => <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>;

const variants = {
  primary: "bg-signal text-petrol-950 hover:bg-signal-strong",
  dark: "bg-petrol-800 text-white hover:bg-petrol-700",
  plain: "border border-[#c3d1d0] bg-white text-ink hover:border-petrol-600 hover:bg-petrol-50",
  danger: "bg-danger text-white hover:bg-[#9c2212]",
};
const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] px-4 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

type Variant = { variant?: keyof typeof variants };
export const Button = ({ variant = "plain", className = "", ...p }: ComponentProps<"button"> & Variant) => <button type="button" className={`${base} ${variants[variant]} ${className}`} {...p} />;
export const LinkButton = ({ variant = "plain", className = "", ...p }: ComponentProps<typeof Link> & Variant) => <Link className={`${base} ${variants[variant]} ${className}`} {...p} />;

export function Page({ title, intro, action, children }: { title: string; intro?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-7 sm:px-8 sm:py-9">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-tight">{title}</h1>
          {intro && <p className="mt-1 max-w-[68ch] text-[17px] text-muted">{intro}</p>}
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card min-w-0 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5"><h2 className="text-xl font-semibold">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

const plates = ["#14626a", "#8a4b1f", "#4b5a2a", "#6a3350", "#2f4f7f", "#7a5a00"];
export function Monogram({ name, large = false }: { name: string; large?: boolean }) {
  const hue = plates[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % plates.length];
  return <span aria-hidden style={{ background: hue }} className={`num grid shrink-0 place-items-center rounded-[9px] font-semibold text-white ${large ? "size-16 text-2xl" : "size-10 text-base"}`}>{initials(name)}</span>;
}

/** Part utilisée d'une limite ; la barre passe au jaune quand elle est atteinte. */
export function Quota({ label, used, max }: { label: string; used: number; max: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3"><span className="text-muted">{label}</span><span className="num font-semibold">{used} sur {max}</span></div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-petrol-100"><div className="h-full rounded-full" style={{ width: `${Math.min(100, (used / max) * 100)}%`, background: used >= max ? "var(--color-signal-strong)" : "var(--color-petrol-600)" }} /></div>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="px-5 py-12 text-center"><p className="text-lg font-semibold">{title}</p><div className="mx-auto mt-1 max-w-[52ch] text-muted">{children}</div></div>;
}

export function SearchBox({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="relative block w-full sm:w-80">
      <span className="sr-only">{label}</span>
      <Search aria-hidden className="absolute left-3 top-3 size-5 text-muted" />
      <input type="search" className="field !pl-10" placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Filters<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string, number?][]; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1.5 overflow-x-auto p-1 -m-1">
      {options.map(([key, text, count]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}
          className={`min-h-11 shrink-0 rounded-[9px] px-3.5 text-[15px] font-medium transition-colors ${value === key ? "bg-petrol-800 text-white" : "text-muted hover:bg-petrol-100 hover:text-ink"}`}>
          {text}{count !== undefined && <span className="num ml-1.5 opacity-75">{count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: (p: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": note ? `${id}-n` : undefined })}
      {note && <p id={`${id}-n`} className={`mt-1.5 text-[15px] ${error ? "text-danger" : "text-muted"}`}>{note}</p>}
    </div>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }} className="m-auto w-[min(520px,calc(100vw-32px))] rounded-2xl p-0 text-ink shadow-2xl">
      <div className="flex items-start justify-between gap-4 px-6 pt-6">
        <h2 id={id} className="text-2xl font-semibold leading-tight">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Fermer" className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-ground"><X className="size-5" /></button>
      </div>
      <div className="space-y-5 px-6 pb-6 pt-3">{children}</div>
    </dialog>
  );
}

/** Mot de passe montré une seule fois. */
export function Secret({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-petrol-950 p-4 text-white">
      <code className="min-w-0 flex-1 break-all text-lg">{value}</code>
      <Button variant="primary" onClick={() => navigator.clipboard.writeText(value).then(() => setCopied(true), () => toast("Copie impossible : sélectionnez le texte"))}>
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? "Copié" : "Copier"}
      </Button>
    </div>
  );
}

let message = "";
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const show = (v: string) => { message = v; listeners.forEach((l) => l()); };
export function toast(v: string) {
  clearTimeout(timer);
  show(v);
  timer = setTimeout(() => show(""), 4000);
}
export function Toaster() {
  const text = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => message, () => "");
  return <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">{text && <p className="flex items-center gap-2 rounded-xl bg-petrol-950 px-5 py-3 font-medium text-white shadow-2xl"><Check className="size-5 text-signal" />{text}</p>}</div>;
}
