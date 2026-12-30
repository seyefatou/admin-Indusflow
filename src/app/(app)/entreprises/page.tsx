import type { Metadata } from "next";

import { TenantList } from "@/components/tenant-list";

export const metadata: Metadata = { title: "Entreprises" };

export default function TenantsPage() {
  return <TenantList />;
}
