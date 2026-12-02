import Hero from "@/components/home/Hero";
import Manifesto from "@/components/home/Manifesto";
import Impact from "@/components/home/Impact";
import Audiences from "@/components/home/Audiences";
import Programs from "@/components/home/Programs";
import BoothTeaser from "@/components/home/BoothTeaser";
import Ladder from "@/components/sections/Ladder";
import Colleges from "@/components/home/Colleges";
import PartnersTeaser from "@/components/home/PartnersTeaser";
import Voices from "@/components/home/Voices";
import Archive from "@/components/home/Archive";
import TeamTeaser from "@/components/home/TeamTeaser";
import ChapterRail from "@/components/home/ChapterRail";

export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Impact />
      <Audiences />
      <Programs />
      <BoothTeaser />
      <Ladder />
      <Colleges />
      <PartnersTeaser />
      <Voices />
      <Archive />
      <TeamTeaser />
      <ChapterRail />
    </>
  );
}
