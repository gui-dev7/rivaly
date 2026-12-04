import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameDetailView } from "@/components/sections/GameDetailView";
import { Slug } from "@/lib/validation/schemas";
import { getGame } from "@/server/rawg";

/**
 * O servidor só confere se o jogo existe (slug inválido ou inexistente → 404)
 * e monta o título da aba. O conteúdo é buscado no navegador pelo useApi,
 * como pede a Parte 2 (o fetch do servidor fica no cache por 1 h, então a
 * segunda busca não gasta cota da RAWG).
 */
async function load(slug: string) {
  const parsed = Slug.safeParse(slug);
  if (!parsed.success) return null;
  return (await getGame(parsed.data)).game;
}

export async function generateMetadata({ params }: PageProps<"/jogos/[slug]">): Promise<Metadata> {
  const game = await load((await params).slug);
  return game ? { title: game.name, description: `${game.name}: detalhes, plataformas e squads na RIVALY.` } : { title: "Jogo não encontrado" };
}

export default async function GamePage({ params }: PageProps<"/jogos/[slug]">) {
  const { slug } = await params;
  const game = await load(slug);
  if (!game) notFound();
  return <GameDetailView slug={game.slug} />;
}
