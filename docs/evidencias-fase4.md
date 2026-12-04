# Evidências da Fase 4

Cada item do enunciado ligado ao arquivo e à função ou linha onde ele está. Os números de linha valem para o commit da entrega na branch `fase4-next`.

## Parte 1: Next.js + Tailwind, páginas e componentes

| Item | Onde | Como |
|---|---|---|
| Next.js com React | `package.json` (`next` 16.5.0, `react` 19.3.1) · `src/app/` | App Router: cada pasta de `src/app` é uma rota. |
| **5+ páginas navegáveis** | `src/app/page.tsx`, `jogos/page.tsx`, `jogos/[slug]/page.tsx`, `squads/page.tsx`, `arena/page.tsx`, `clas/page.tsx`, `clas/[tag]/page.tsx`, `jogadores/[nick]/page.tsx`, `perfil/page.tsx`, `sobre/page.tsx` | 10 rotas, mais `loading.tsx`, `error.tsx` e `not-found.tsx`. A navegação vem de `src/config/site.ts` (`NAV`). |
| Navegação entre páginas | `src/components/layout/Navbar.tsx` · `MobileNav.tsx` · `Footer.tsx` | `next/link`, `aria-current="page"` no item ativo (`isActive`), barra inferior com 5 itens no celular e painel "Mais". |
| **Componentes reutilizáveis** | ver a tabela abaixo | Mesmo componente em várias telas, com props. |
| **Interface toda com Tailwind** | `src/app/globals.css:8` (`@theme`) | Tokens da marca (`--color-ink`, `--color-primary`…). `--color-*: initial` remove a paleta padrão: classes soltas como `bg-blue-500` não existem. Sem CSS por página. |
| Identidade das fases anteriores | `globals.css` (tokens de `css/variables.css` da V3) · `src/app/layout.tsx:2` (`next/font/local`) · `src/components/icons/Icon.tsx` | Preto `#050505` + amarelo `#FFD400`, Chakra Petch e Jersey 10 locais, cantos retos, ícones da V3 convertidos em JSX, símbolo `><`. |
| Responsivo | grids `sm:` / `md:` / `lg:` / `xl:` em todas as páginas · `globals.css` (`.grid > * { min-width: 0 }`) | Testado em 360, 768 e 1280 px, sem rolagem horizontal (a tabela rola dentro dela mesma). Capturas em `docs/screens/`. |
| Contraste e acessibilidade | foco amarelo (`:focus-visible`) · `Field.tsx` (`aria-invalid`, `aria-describedby`) · `Modal.tsx` (`<dialog>`) · `Tabs.tsx` (setas, Home, End) | Áreas de toque de 44 px (`min-h-11`), skip link no layout, `prefers-reduced-motion` desliga animações. |

### Componentes reutilizáveis e onde são usados

| Componente | Arquivo | Usado em |
|---|---|---|
| `Navbar`, `MobileNav`, `Footer` | `components/layout/` | `app/layout.tsx`: presentes nas 10 páginas |
| `GameCard` | `components/cards/GameCard.tsx` | `/jogos` (`GamesBrowser`), Início (`TrendingGames`), detalhe do clã (jogos foco) |
| `PlayerCard` | `components/cards/PlayerCard.tsx` | detalhe do jogo ("Quem joga"), Arena (adversários sugeridos), Meu Passaporte (parceiros salvos) |
| `ClanCard` | `components/cards/ClanCard.tsx` | `/clas` |
| `MatchCard` | `components/cards/MatchCard.tsx` | `/squads` |
| `Button` / `ButtonLink` | `components/ui/Button.tsx` | 16 arquivos (todas as páginas com ação) |
| `EmptyState` / `ErrorState` | `components/ui/Feedback.tsx` | 8 e 9 arquivos (toda tela de dados) |
| `Modal` | `components/ui/Modal.tsx` | Squads (breakdown), Clã (sair), Passaporte (apagar dados) |
| `RankingTable` | `components/data/RankingTable.tsx` | Arena e Início |
| `PageHeader`, `Badge`, `Meter`, `Avatar`, `DataSourceBadge` | `components/layout/`, `components/ui/`, `components/data/` | Várias páginas (ver `grep -rl "<Badge" src`) |

## Parte 2: dados dinâmicos

| Item | Onde | Como |
|---|---|---|
| **`useEffect`** | `src/hooks/useApi.ts:64` | Efeito que dispara a busca quando a URL (ou o corpo) muda. |
| **`async/await`** | `src/hooks/useApi.ts:68` (`async function load`) | Função assíncrona dentro do efeito. |
| **`fetch`** | `src/hooks/useApi.ts:70` (`await fetch(target, { signal })`) e `:76` (`await response.json()`) | Lê o envelope `{ data, meta }` ou `{ error }`. |
| Cancelamento | `src/hooks/useApi.ts:66` (`new AbortController`) e `:97` (`controller.abort()`) | Trocar o filtro ou sair da tela cancela a requisição anterior, sem condição de corrida. |
| Estados de tela | `src/hooks/useApi.ts:29` (`idle \| loading \| success \| empty \| error`) | Cada tela mostra skeletons, lista, estado vazio ou erro com `retry()` ("Tentar de novo"). |
| Telas que usam o hook | `components/sections/`: `HomeSections`, `GamesBrowser`, `GameDetailView`, `SquadFinder` (POST), `ArenaView`, `ClansBrowser`, `ClanDetailView`, `PlayerDetailView`, `PassportView` | Nenhuma busca solta em componente. |
| **API externa pública** | `src/server/rawg.ts:189` (`searchGames`) e `:215` (`getGame`) | RAWG, com a chave só no servidor (`:1` `import "server-only"`, `:32` `apiKey`), timeout de 8 s, cache de 1 h e DTOs próprios. |
| **API simulada (JSON local)** | `src/data/*.json` · `src/server/data-source.ts:32` · `src/app/api/*/route.ts` | 8 Route Handlers sobre os JSON semeados, validados com zod no carregamento. |
| Reserva quando a API externa falha | `src/server/rawg.ts:153` (`searchLocal`) · `src/data/games-fallback.json` | Sem chave ou com erro, catálogo local; a tela mostra "Catálogo local". |
| **Componentes visuais de dados** | cards (`GameCard`, `PlayerCard`, `ClanCard`, `MatchCard`), listas e **tabela de pontuação** `components/data/RankingTable.tsx` | A tabela tem `<caption>`, `scope`, cabeçalho fixo (`sticky top-0`), a linha da pessoa destacada e rolagem horizontal própria. |
| Dados coerentes com o tema | jogos, jogadores com rank, função e horário, clãs, ranking da temporada | O mesmo domínio da RIVALY desde a V1. |

## Estado (`useState`) e efeitos (`useEffect`): exemplos

| Arquivo | Estado ou efeito | Para quê |
|---|---|---|
| `hooks/useApi.ts` | `useState` (resultado da requisição, tentativa) e `useEffect` (busca) | O carregamento de dados de todas as telas |
| `hooks/useDebouncedValue.ts:9` | `useState` + `useEffect` com `setTimeout` | Espera 300 ms depois da digitação |
| `components/sections/GamesBrowser.tsx:39` e `:53` | texto da busca; efeito que leva a busca para a URL | Busca com debounce refletida na URL |
| `components/sections/SquadFinder.tsx:70` | efeito que registra a busca no Passaporte uma vez | XP e melhor match |
| `components/sections/ArenaView.tsx:52` | aba (Jogadores/Clãs) e filtro por jogo | Tabela de pontuação |
| `components/ui/Modal.tsx:32` · `layout/MobileNav.tsx:27` | efeito que abre e fecha o `<dialog>` e devolve o foco | Acessibilidade |
| `hooks/useLocalProfile.ts` | `useSyncExternalStore` sobre o LocalStorage | Passaporte sincronizado entre telas e abas |

## Testes e verificação

- `npm test`: 32 testes no Vitest.
  - `tests/parity.test.ts`: paridade com a V3, com 495 notas de compatibilidade, XP, Elo, RNG, candidaturas e DNA.
  - `tests/api.test.ts`: as 8 rotas, com entrada válida, inválida e inexistente, injeção de falhas, limite de requisições e a garantia de que a chave não vaza.
  - `tests/storage-profile.test.ts`: storage, perfil e utilitários do servidor.
- `npm run lint`, `npm run typecheck` e `npm run build` sem erros.
