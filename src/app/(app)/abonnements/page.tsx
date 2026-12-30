import type { Metadata } from "next";

import { Subscriptions } from "@/components/subscriptions";

export const metadata: Metadata = { title: "Abonnements" };

export default function SubscriptionsPage() {
  return <Subscriptions />;
}
