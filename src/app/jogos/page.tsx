import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { GamesBrowser } from "@/components/sections/GamesBrowser";
import { Loader } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: "Jogos",
  description: "Catálogo de jogos com busca, filtros e a sua biblioteca. Dados da RAWG, com catálogo local de reserva.",
};

export default function GamesPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Biblioteca"
        title="Jogos"
        lede="Busque no catálogo, filtre por gênero e plataforma e monte a sua biblioteca. Jogos com squad levam direto ao Squad Finder."
      />
      {/* useSearchParams precisa de um limite de Suspense. */}
      <Suspense fallback={<Loader label="Carregando o catálogo" />}>
        <GamesBrowser />
      </Suspense>
    </div>
  );
}
