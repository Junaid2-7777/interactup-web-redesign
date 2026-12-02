import type { Metadata } from "next";
import PartnersPage from "@/components/pages/PartnersPage";

export const metadata: Metadata = {
  title: "Partner with InteractUp",
  description: "Reach 5,000+ ambitious students across 45+ campuses. Title a competition, send a leader, activate a campus or fund equal expression.",
};

export default function Page() {
  return <PartnersPage />;
}
