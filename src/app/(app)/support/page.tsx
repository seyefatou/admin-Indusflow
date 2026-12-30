import type { Metadata } from "next";

import { Support } from "@/components/support";

export const metadata: Metadata = { title: "Accès de support" };

export default function SupportPage() {
  return <Support />;
}
