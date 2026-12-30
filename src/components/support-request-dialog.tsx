"use client";

import { useState } from "react";

import { requestSupport } from "@/lib/platform";
import type { Tenant } from "@/lib/types";

import { Button, Dialog, Field, toast } from "./ui";

export function SupportRequestDialog({ tenant, onClose }: { tenant: Tenant; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  return (
    <Dialog title={`Demander un accès à ${tenant.name}`} onClose={onClose}>
      <p className="text-[17px] text-muted">L&apos;entreprise accepte ou refuse, et choisit la durée. Tout ce que vous y ferez sera inscrit dans son journal.</p>
      <form className="space-y-5" onSubmit={async (e) => { e.preventDefault(); if (!reason.trim()) return setError("Expliquez pourquoi vous demandez cet accès."); await requestSupport(tenant.id, reason); onClose(); toast("Demande enregistrée"); }}>
        <Field label="Motif, visible par l'entreprise" error={error}>{(p) => <textarea {...p} rows={3} maxLength={500} className="field py-2.5" value={reason} onChange={(e) => { setReason(e.target.value); setError(undefined); }} />}</Field>
        <div className="flex flex-wrap justify-end gap-3"><Button onClick={onClose}>Annuler</Button><Button type="submit" variant="dark">Demander l&apos;accès</Button></div>
      </form>
    </Dialog>
  );
}
