import type { Metadata } from "next";
import TeamPage from "@/components/pages/TeamPage";

export const metadata: Metadata = {
  title: "National Core Committee",
  description: "Meet the students and alumni leading InteractUp in the 2026–27 tenure, and see what committee members receive.",
};

export default function Page() {
  return <TeamPage />;
}
