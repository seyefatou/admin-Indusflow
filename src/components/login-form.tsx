"use client";

import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button, Field } from "./ui";

/** Démonstration : rien n'est vérifié ni envoyé tant que l'API n'a pas de compte plateforme. */
export function LoginForm() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  return (
    <form className="mt-8 space-y-5" onSubmit={(e) => { e.preventDefault(); router.push("/"); }}>
      <Field label="Adresse e-mail">{(p) => <input {...p} type="email" autoComplete="username" className="field" placeholder="nom@entreprise.com" />}</Field>
      <Field label="Mot de passe">
        {(p) => (
          <div className="relative">
            <input {...p} type={visible ? "text" : "password"} autoComplete="current-password" className="field !pr-12" />
            <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute right-0 top-0 grid size-11 place-items-center text-muted hover:text-ink">
              {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        )}
      </Field>
      <Button type="submit" variant="primary" className="w-full">Se connecter</Button>
      <p className="rounded-xl bg-signal-soft p-4 text-signal-ink">Démonstration : la connexion n&apos;est pas encore reliée à l&apos;API. Laissez les champs vides et cliquez sur « Se connecter ».</p>
    </form>
  );
}
