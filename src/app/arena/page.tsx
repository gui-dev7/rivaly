import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ArenaView } from "@/components/sections/ArenaView";
import { Loader } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: "Arena",
  description: "Ranking da temporada e duelos com rating no estilo Elo. A chance de vitória e a conta aparecem antes e depois de cada partida.",
};

export default function ArenaPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Arena"
        title="Arena"
        lede="Duele com a comunidade e suba no ranking da semana. Antes de aceitar, você vê a chance de vitória e quanto rating está em jogo."
      />
      <Suspense fallback={<Loader label="Abrindo a Arena" />}>
        <ArenaView />
      </Suspense>
    </div>
  );
}
