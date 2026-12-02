import type { Metadata } from "next";
import ProgramsPage from "@/components/pages/ProgramsPage";

export const metadata: Metadata = {
  title: "Programmes",
  description: "Seventeen ways into InteractUp: national speaking competitions, leadership tenures, founder circles and wellness rooms across four tracks.",
};

export default function Page() {
  return <ProgramsPage />;
}
