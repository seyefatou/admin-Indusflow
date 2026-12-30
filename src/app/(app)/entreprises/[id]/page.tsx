import type { Metadata } from "next";

import { TenantDetail } from "@/components/tenant-detail";

export const metadata: Metadata = { title: "Fiche entreprise" };

export default async function TenantPage({ params }: { params: Promise<{ id: string }> }) {
  return <TenantDetail id={(await params).id} />;
}
