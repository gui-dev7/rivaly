/**
 * site.ts — a fonte única da navegação e dos créditos.
 * Navbar, barra inferior do celular, painel "Mais", rodapé e o mapa do
 * site (/sobre) leem daqui. Mudou aqui, mudou em todos.
 */

import type { IconName } from "@/components/icons/Icon";

export type NavItem = {
  href: string;
  label: string;
  short?: string;
  icon: IconName;
  description: string;
};

export const NAV: NavItem[] = [
  { href: "/", label: "Início", icon: "home", description: "Apresentação, prévia do ranking e jogos em alta." },
  { href: "/jogos", label: "Jogos", icon: "library", description: "Catálogo com busca, filtros e a sua biblioteca." },
  { href: "/squads", label: "Squads", icon: "users", description: "Squad Finder: parceiros compatíveis, com a conta à mostra." },
  { href: "/arena", label: "Arena", icon: "target", description: "Ranking da temporada e duelos com rating no estilo Elo." },
  { href: "/clas", label: "Clãs", icon: "shield", description: "Clãs da comunidade e a compatibilidade de cada um com você." },
  { href: "/perfil", label: "Meu Passaporte", short: "Passaporte", icon: "id", description: "Seu perfil local: DNA, nível, conquistas e rating." },
  { href: "/sobre", label: "Sobre", icon: "info", description: "O projeto, a origem dos dados, o mapa do site e o roteiro." },
];

/** Barra inferior do celular: quatro destinos fixos + "Mais". */
export const MOBILE_PRIMARY = ["/", "/jogos", "/squads", "/arena"];

/** Exemplos de rotas dinâmicas para o mapa do site. */
export const DYNAMIC_ROUTES = [
  { pattern: "/jogos/[slug]", example: "/jogos/valorant", description: "Detalhe de um jogo do catálogo." },
  { pattern: "/clas/[tag]", example: "/clas/nox", description: "Elenco, requisitos e candidatura de um clã." },
  { pattern: "/jogadores/[nick]", example: "/jogadores/nova", description: "Passaporte de um jogador da comunidade simulada." },
];

export const SITE = {
  name: "RIVALY",
  tagline: "Find allies. Meet rivals.",
  description:
    "Plataforma de identidade gamer: Passaporte, DNA Gamer, Squad Finder, Arena com rating Elo e Clãs. Comunidade simulada, perfil local.",
  url: "https://rivaly-social.vercel.app",
} as const;

export const CREDITS = {
  author: "Guilherme Oliveira Santos",
  rm: "RM576218",
  school: "FIAP",
  year: 2026,
  line: "RIVALY · Guilherme Oliveira Santos · RM576218 · FIAP 2026",
} as const;

/** Vídeo da apresentação. Vazio = a seção da página inicial não aparece. */
export const PRESENTATION_VIDEO_URL = process.env.NEXT_PUBLIC_PRESENTATION_VIDEO_URL?.trim() ?? "";

/** Converte um link do YouTube no player sem cookies (youtube-nocookie). */
export function youtubeEmbed(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
}
