import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlayerDetailView } from "@/components/sections/PlayerDetailView";
import { Nick } from "@/lib/validation/schemas";
import { playerByHandle } from "@/server/data-source";

function find(nick: string) {
  const parsed = Nick.safeParse(nick);
  return parsed.success ? playerByHandle(parsed.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/jogadores/[nick]">): Promise<Metadata> {
  const player = find((await params).nick);
  return player ? { title: player.nickname, description: `Passaporte de ${player.nickname} na comunidade simulada da RIVALY.` } : { title: "Jogador não encontrado" };
}

export default async function PlayerPage({ params }: PageProps<"/jogadores/[nick]">) {
  const player = find((await params).nick);
  if (!player) notFound();
  return <PlayerDetailView handle={player.handle} />;
}
