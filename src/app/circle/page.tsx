import type { Metadata } from "next";
import CirclePage from "@/components/pages/CirclePage";

export const metadata: Metadata = {
  title: "Find Your Circle",
  description: "Answer three questions and get matched with the InteractUp programmes that fit your goals.",
};

export default function Page() {
  return <CirclePage />;
}
