"use client";

import { useState } from "react";

import { longDate } from "@/lib/format";
import { renew, renewalDate } from "@/lib/platform";
import type { Tenant } from "@/lib/types";

import { Button, Dialog, toast } from "./ui";

export function RenewDialog({ tenant, onClose }: { tenant: Tenant; onClose: () => void }) {
  const [months, setMonths] = useState(12);
  return (
    <Dialog title={`Prolonger ${tenant.name}`} onClose={onClose}>
      <p className="text-[17px] text-muted">À faire après réception du paiement : la facturation reste manuelle.</p>
      <fieldset>
        <legend className="mb-2 font-medium">Durée</legend>
        <div className="grid grid-cols-4 gap-2">
          {[1, 3, 6, 12].map((m) => (
            <label key={m} className="grid min-h-16 cursor-pointer place-items-center rounded-xl border-2 border-line text-center leading-tight has-checked:border-petrol-700 has-checked:bg-petrol-50 has-focus-visible:outline-3 has-focus-visible:outline-petrol-600">
              <input type="radio" name="months" className="sr-only" checked={months === m} onChange={() => setMonths(m)} /><span><span className="num block text-xl font-bold">{m}</span>mois</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="rounded-xl bg-petrol-50 p-4">Nouvelle échéance : <strong>{longDate(renewalDate(tenant, months))}</strong></p>
      <div className="flex flex-wrap justify-end gap-3"><Button onClick={onClose}>Annuler</Button><Button variant="dark" onClick={async () => { await renew(tenant.id, months); onClose(); toast("Abonnement prolongé"); }}>Prolonger l&apos;abonnement</Button></div>
    </Dialog>
  );
}
