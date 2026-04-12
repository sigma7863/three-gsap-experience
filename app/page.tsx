import ExperienceCanvas from "@/components/ExperienceCanvas";
import HeroOverlay from "@/components/HeroOverlay";

export default function Home() {
  return (
    <main className="relative h-dvh w-dvw overflow-hidden bg-black text-zinc-50">
      <ExperienceCanvas />
      <HeroOverlay />
    </main>
  );
}
