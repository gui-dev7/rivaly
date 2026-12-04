import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ClansBrowser } from "@/components/sections/ClansBrowser";

export const metadata: Metadata = {
  title: "Clãs",
  description: "Clãs da comunidade simulada, com a compatibilidade de cada um com você e os requisitos para entrar.",
};

export default function ClansPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Comunidade"
        title="Clãs"
        lede="Encontre um clã com o seu jeito de jogar. A compatibilidade é a média do motor entre você e cada membro do elenco."
      />
      <ClansBrowser />
    </div>
  );
}
