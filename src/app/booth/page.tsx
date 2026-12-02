import type { Metadata } from "next";
import BoothPage from "@/components/pages/BoothPage";

export const metadata: Metadata = {
  title: "The 30-Second Speaker Booth",
  description: "Get a surprise topic, speak for 30 seconds and see your pace, filler words, talk time and fluency score. A free practice room in your browser.",
};

export default function Page() {
  return <BoothPage />;
}
