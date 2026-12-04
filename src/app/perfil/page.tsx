import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PassportView } from "@/components/sections/PassportView";

export const metadata: Metadata = {
  title: "Meu Passaporte",
  description: "Seu Passaporte Gamer local: DNA, nível, conquistas, biblioteca, rating de Arena e clã.",
};

export default function PassportPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow="Você" title="Meu Passaporte" lede="Quem você é como jogador, num registro só. Tudo o que você faz na RIVALY volta para cá." />
      <PassportView />
    </div>
  );
}
