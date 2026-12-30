import type { Metadata } from "next";

import { NewTenantForm } from "@/components/new-tenant-form";

export const metadata: Metadata = { title: "Nouvelle entreprise" };

export default function NewTenantPage() {
  return <NewTenantForm />;
}
