import type { Metadata } from "next";
import ImmersionPage from "@/components/pages/ImmersionPage";

export const metadata: Metadata = {
  title: "University Immersion Program, New Delhi",
  description: "A customisable 2–7 day experiential learning programme for universities and colleges: live market challenges, strategic mind games and behavioural observation.",
};

export default function Page() {
  return <ImmersionPage />;
}
