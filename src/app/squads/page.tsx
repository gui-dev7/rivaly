import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SquadFinder } from "@/components/sections/SquadFinder";
import { Loader } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: "Squads",
  description: "Squad Finder: parceiros compatíveis em sete fatores, com a conta de cada nota.",
};

export default function SquadsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Squad Finder"
        title="Squads"
        lede="Diga o que falta no seu time. A RIVALY compara você com cada jogador em sete fatores e mostra onde cada ponto foi ganho e perdido."
      />
      <Suspense fallback={<Loader label="Preparando a busca" />}>
        <SquadFinder />
      </Suspense>
    </div>
  );
}
