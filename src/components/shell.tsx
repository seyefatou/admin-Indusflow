"use client";

import { Building2, CalendarClock, LayoutDashboard, LifeBuoy, LogOut, Menu, ScrollText, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { usePlatform } from "@/lib/platform";

import { Brand } from "./brand";
import { Toaster } from "./ui";

const links = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/entreprises", label: "Entreprises", icon: Building2 },
  { href: "/abonnements", label: "Abonnements", icon: CalendarClock },
  { href: "/support", label: "Accès de support", icon: LifeBuoy },
  { href: "/journal", label: "Journal", icon: ScrollText },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const data = usePlatform();
  const late = data?.tenants.filter((t) => t.status === "grace").length ?? 0;

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <div className="min-h-dvh lg:pl-[264px]">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">Aller au contenu</a>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-petrol-950 px-4 py-3 lg:hidden">
        <Brand />
        <button type="button" aria-label="Ouvrir le menu" aria-expanded={open} onClick={() => setOpen(true)} className="grid size-11 place-items-center rounded-lg text-white"><Menu /></button>
      </div>
      {open && <button type="button" aria-label="Fermer le menu" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-petrol-950/60 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col overflow-y-auto bg-petrol-950 transition-[translate,visibility] lg:visible lg:translate-x-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`}>
        <div className="flex items-center justify-between p-5"><Brand /><button type="button" aria-label="Fermer le menu" onClick={() => setOpen(false)} className="grid size-11 place-items-center text-white lg:hidden"><X /></button></div>
        <nav aria-label="Menu principal" className="mt-3 flex-1 space-y-1 px-3">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-[10px] px-3.5 text-[17px] font-medium transition-colors ${active ? "bg-petrol-800 text-white" : "text-petrol-200 hover:bg-petrol-900 hover:text-white"}`}>
                <Icon className={`size-5 ${active ? "text-signal" : ""}`} aria-hidden />{label}
                {href === "/abonnements" && late > 0 && <span className="num ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-signal px-1.5 text-sm font-bold text-petrol-950" title={`${late} en délai de grâce`}>{late}</span>}
              </Link>
            );
          })}
        </nav>
        <p className="mx-5 border-t border-petrol-800 py-4 text-[15px] leading-snug text-petrol-200">Vous gérez les entreprises, sans voir leurs stocks ni leurs documents.</p>
        <Link href="/connexion" className="flex min-h-14 items-center gap-3 border-t border-petrol-800 px-6 text-petrol-200 hover:text-white"><LogOut className="size-5" aria-hidden />Se déconnecter</Link>
      </aside>
      <div className="hazard h-1.5" aria-hidden />
      <p className="border-b border-line bg-white px-4 py-2 text-[15px] text-muted sm:px-8">Données de démonstration : entreprises inventées, changements perdus au rechargement de la page.</p>
      <main id="contenu">{data ? children : <Loading />}</main>
      <Toaster />
    </div>
  );
}

const Loading = () => <div role="status" className="mx-auto max-w-[1240px] space-y-6 px-4 py-9 sm:px-8"><span className="sr-only">Chargement</span><div className="h-10 w-64 rounded-lg bg-petrol-100" /><div className="h-72 rounded-2xl bg-petrol-100" /><div className="h-56 rounded-2xl bg-petrol-50" /></div>;
