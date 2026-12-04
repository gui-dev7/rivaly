# RIVALY

> **Find allies. Meet rivals.** Plataforma de identidade gamer (Rival + Ally) construída em torno do **Passaporte Gamer**.

Produção: <https://rivaly-social.vercel.app>

A RIVALY reúne num registro só quem a pessoa é como jogadora (jogos, rank, horários, função no time, estilo e o **DNA Gamer**) e usa esse Passaporte para encontrar parceiros e adversários compatíveis. Toda nota mostra a própria conta: o breakdown da compatibilidade, a chance de vitória, o ganho ou a perda de rating, o motivo de um clã aceitar ou recusar.

```text
Biblioteca → preferências → DNA Gamer → compatibilidade → Squads → Arena e Clãs → XP e conquistas → Passaporte
```

**O problema que resolve:** achar gente para jogar ainda é sorte (fila aleatória, grupo lotado, alguém que joga em outro horário ou noutro ritmo). A RIVALY compara jeitos de jogar em sete fatores e explica o resultado.

Projeto individual "Happy Game" (FIAP), Fases 1 a 4. Guilherme Oliveira Santos, RM576218, 2026. As versões anteriores (HTML, CSS, JS e Bootstrap) estão preservadas na tag [`v3.0.0`](https://github.com/gui-dev7/rivaly/tree/v3.0.0).

---

## Novidades da Fase 4

A RIVALY foi reconstruída sobre **Next.js (App Router) + React + TypeScript + Tailwind CSS**, com API própria:

- **10 rotas** navegáveis e páginas globais de carregamento, erro e 404.
- **API própria** em Route Handlers: catálogo de jogos vindo da **RAWG** (API externa pública), com reserva num catálogo local, e uma **API simulada** (JSON semeado) para jogadores, clãs, ranking e Squad Finder.
- Dados consumidos no navegador com **`fetch` + `async/await` + `useEffect`** num hook único e comentado ([`src/hooks/useApi.ts`](src/hooks/useApi.ts)).
- **Domínio portado** para TypeScript sem mudar nenhuma fórmula, com **teste de paridade** contra a V3.
- **Segurança**: CSP com nonce, validação com zod em toda rota, limite de requisições, chave da RAWG só no servidor.

Onde está cada item do enunciado: [`docs/evidencias-fase4.md`](docs/evidencias-fase4.md).

---

## Stack

| Pacote | Versão |
|---|---|
| Next.js (App Router, Turbopack) | 16.5.0 |
| React / React DOM | 19.3.1 |
| TypeScript (`strict: true`) | 5.9.3 |
| Tailwind CSS (`@tailwindcss/turbopack`) | 4.3.5 |
| zod | 4.6.7 |
| Vitest | 5.1.2 |
| ESLint (`eslint-config-next`) | 10.16.0 / 16.5.0 |

Versões conferidas com `npm view` no início da Fase 4. Duas diferenças em relação ao que se esperava:
- **TypeScript:** a versão estável mais recente é a 7.0, mas o `create-next-app@16.5.0` fixa a 5.9.3, e ela foi mantida.
- **Tailwind:** no Next 16.5 ele entra pelo `@tailwindcss/turbopack`, e não pelo `@tailwindcss/postcss`.

Nenhuma biblioteca de UI, nem Bootstrap, nem fonte remota. As fontes (Chakra Petch e Jersey 10) são servidas do próprio site via `next/font/local`.

---

## Como rodar localmente

Pré-requisito: **Node.js 24** (ver [`.nvmrc`](.nvmrc); funciona a partir do 20.9).

```bash
npm install
cp .env.example .env.local   # opcional
npm run dev                  # http://localhost:3000
```

**Sem chave da RAWG, o catálogo local é usado automaticamente**: a RIVALY funciona por completo só com `npm install && npm run dev`. A interface mostra a origem real dos dados ("Dados: RAWG" ou "Catálogo local").

### Chave da RAWG (opcional)

1. Crie uma conta em <https://rawg.io/apidocs> e gere uma chave (plano gratuito, uso não comercial).
2. **Local:** coloque `RAWG_API_KEY=<sua chave>` em `.env.local` (o arquivo fica fora do Git).
3. **Vercel:** *Settings → Environment Variables → `RAWG_API_KEY`*.

A chave é lida só em [`src/server/rawg.ts`](src/server/rawg.ts) (que começa com `import "server-only"`). Nunca use o prefixo `NEXT_PUBLIC_` para ela.

> Redes corporativas com inspeção de TLS (proxy/firewall) podem bloquear `api.rawg.io`. Nesse caso o app cai no catálogo local sozinho. Se a rede tiver uma autoridade certificadora própria instalada no sistema, `npm run dev:system-ca` faz o Node confiar nela.

### Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `RAWG_API_KEY` | Catálogo da RAWG. Vazia = catálogo local. |
| `ENABLE_FAULT_INJECTION` | `true` liga `?simulate=slow` (atraso de 1,5 s) e `?simulate=error` (502) nas rotas da API, para mostrar os estados de carregamento e de erro. Desligada por padrão. |
| `NEXT_PUBLIC_PRESENTATION_VIDEO_URL` | Link do vídeo de apresentação (YouTube). Vazia = a seção da home não aparece. |

Exemplo de demonstração de falha: com `ENABLE_FAULT_INJECTION=true`, abra `/jogos?simulate=slow` (skeletons) ou `/jogos?simulate=error` (estado de erro com "Tentar de novo").

### Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm run start` | Build e servidor de produção |
| `npm run lint` | ESLint (regras do Next e do React) |
| `npm run typecheck` | Gera os tipos das rotas e roda `tsc --noEmit` |
| `npm test` / `npm run test:watch` | Vitest: domínio, paridade com a V3, API e storage |

---

## Rotas

| Rota | Página |
|---|---|
| `/` | Início: herói, cadeia de valor, top 5 do ranking e jogos em alta (da API) |
| `/jogos` | Catálogo com busca (debounce de 300 ms), gênero, plataforma, ordem e paginação na URL |
| `/jogos/[slug]` | Detalhe do jogo; "Encontrar squad para este jogo" e quem joga |
| `/squads` | Squad Finder com breakdown dos 7 fatores em modal |
| `/arena` | Tabela de pontuação (jogadores e clãs) e duelo com chance de vitória |
| `/clas` | Clãs com compatibilidade com você |
| `/clas/[tag]` | Elenco, requisitos, candidatura com motivo (aceite ou recusa) |
| `/jogadores/[nick]` | Passaporte de um jogador da comunidade simulada |
| `/perfil` | Meu Passaporte: criar, DNA Gamer, nível, conquistas, biblioteca, exportar e apagar |
| `/sobre` | O projeto, comunidade simulada, origem dos dados, mapa do site e roteiro |

Slug, tag ou apelido inexistente chama `notFound()` e mostra a página 404 da marca, com `noindex`. Como existe um `loading.tsx` global, a resposta começa a ser enviada antes da verificação, e o código HTTP fica 200 (comportamento documentado do Next.js 16). As rotas da API respondem 404 de verdade.

## API

Contrato: sucesso `{ data, meta }` (`meta.source`: `"rawg" | "local" | "seed"`); erro `{ error: { code, message } }` com 400, 404, 413, 415, 429, 502 ou 500. Toda entrada é validada com zod.

| Endpoint | Exemplo |
|---|---|
| `GET /api/games` | `?search=elden&genre=action&platform=pc&sort=popular&page=1&pageSize=12` |
| `GET /api/games/[slug]` | `/api/games/elden-ring` |
| `GET /api/players` | `?game=valorant&limit=12` (+ campos de perfil para a compatibilidade) |
| `GET /api/players/[nick]` | `/api/players/nova?game=valorant&rank=Gold&roles=support` |
| `GET /api/clans` | `?focus=valorant&policy=open` |
| `GET /api/clans/[tag]` | `/api/clans/nox` |
| `GET /api/ranking` | `?tab=players` ou `?tab=clans&game=lol` |
| `POST /api/squads/match` | corpo JSON: `{ "game": "valorant", "rank": "Diamond", "role": "support", "limit": 8 }` |

```json
// GET /api/ranking?limit=1
{ "data": [{ "position": 1, "id": "p22", "name": "Diego", "handle": "diego", "rating": 1546,
             "tier": { "id": "diamond", "label": "Diamante", "min": 1500 },
             "points": 25, "wins": 8, "losses": 1, "clanTag": "NOX" }],
  "meta": { "source": "seed", "total": 1, "week": "2026-W49" } }

// GET /api/games?page=0
{ "error": { "code": "invalid_input", "message": "Parâmetro \"page\": Use um número a partir de 1." } }
```

---

## Estrutura

```text
src/
  app/            rotas (páginas + api/), layout, loading, error, not-found, globals.css (@theme)
  components/     layout/ (Navbar, MobileNav, Footer, PageHeader, selos) · ui/ (Button, Badge, Field,
                  Modal, Tabs, Feedback) · cards/ (Game, Player, Clan, Match) · data/ (RankingTable,
                  CompatibilityBreakdown, WinChancePanel, Emblem, Avatar, XpBar, GameArt) · sections/ · icons/
  hooks/          useApi (fetch + async/await + useEffect), useLocalProfile, useDebouncedValue
  lib/            domain/ (funções puras), validation/schemas.ts (zod), storage.ts, profile.ts, reference.ts
  server/         rawg.ts, data-source.ts, rate-limit.ts, http.ts (nunca entra no navegador)
  data/           JSON semeados (jogadores, clãs, catálogo, DNA, conquistas, catálogo local de jogos)
  config/site.ts  navegação, créditos e vídeo (fonte única)
  proxy.ts        Content-Security-Policy com nonce
tests/            Vitest (paridade com a V3, API, storage e perfil)
docs/             evidências, arquitetura, decisões, roteiro e capturas (docs/screens)
```

Arquitetura detalhada, com diagrama: [`docs/arquitetura.md`](docs/arquitetura.md). Decisões e alternativas: [`docs/decisoes-fase4.md`](docs/decisoes-fase4.md).

---

## Fórmulas (portadas da V3 sem mudança)

| Conta | Fórmula | Arquivo |
|---|---|---|
| Compatibilidade | `total = round(Σ peso × nota / 100)`; pesos: jogo 20, rank 15, horário 15, estilo 15, função 15, comunicação 10, reputação 10 | `lib/domain/compatibility.ts` |
| XP por nível (1º grau) | `step(L) = 500L + 500` | `lib/domain/xp.ts` |
| XP acumulado (2º grau) | `total(L) = 250L² + 250L − 500`; nível por Bhaskara, O(1) | `lib/domain/xp.ts` |
| Chance de vitória (Elo) | `E = 1 / (1 + 10^((Rb − Ra) / 400))` | `lib/domain/elo.ts` |
| Rating | `ΔR = K × (S − E)`, K = 40 nas 10 primeiras partidas e 32 depois, piso 100 | `lib/domain/elo.ts` |
| Bônus de equilíbrio (2º grau) | `B(p) = 40 × 4p(1 − p)` | `lib/domain/elo.ts` |
| Rating semeado | `700 + 95 × degrau do rank + 5 × (reputação − 60) + 40 × log10(partidas + 1)` | `lib/domain/community.ts` |

O resultado de um duelo é determinístico: um número de `rngFor()` (mulberry32 + FNV-1a, semeado com apelido, adversário, nº da partida e semana) é comparado com `E`. Nenhum `Math.random()` no domínio.

---

## Comunidade simulada

Os 33 jogadores e 7 clãs **não são pessoas reais**. Vêm de `src/data` e tudo o que "fazem" sai de regras explícitas e determinísticas (temporada, pontos de clã, decisão de candidatura com motivos). A interface diz isso com o selo "Comunidade simulada" e na página Sobre.

## Origem dos dados

- **Catálogo de jogos:** RAWG, quando há chave; senão, o catálogo local (`src/data/games-fallback.json`, 32 jogos). A tela mostra qual dos dois.
- **Comunidade:** dados semeados, servidos pela API simulada.
- **Seu Passaporte:** LocalStorage deste navegador (`rivaly:profile`), validado com zod a cada leitura. Sem conta e sem servidor.

---

## Segurança

**Aplicado**
- **CSP com nonce** por requisição (`src/proxy.ts`):
  - `default-src 'self'`; `connect-src 'self'` (o navegador só fala com a própria API);
  - `img-src` com a própria origem, `data:`, `blob:` e `media.rawg.io`;
  - `frame-ancestors 'none'`, `object-src 'none'`; `unsafe-eval` só em desenvolvimento.
- Outros cabeçalhos (`next.config.ts`): `nosniff`, `Referrer-Policy`, `Permissions-Policy` restritiva, `X-Frame-Options: DENY`, COOP, HSTS e `poweredByHeader: false`.
- **Validação com zod** em toda rota, com allowlists e limites; erros 400 em português e sem stack trace. O corpo do POST precisa ser JSON e tem limite de 4 KB.
- **Chave da RAWG** só no servidor. Não aparece em log nem em URL logada, e a resposta da RAWG vira DTO próprio, validado.
- **Limite de requisições** por IP (40 por minuto) nas rotas que chamam a RAWG, com resposta 429 e `Retry-After`.
- **Sem injeção de HTML**: tudo é renderizado via JSX. O texto digitado é validado (tamanho, `trim`, sem `<` e `>`).
- **LocalStorage** acessado só por `src/lib/storage.ts`, com namespace, versão de schema e reserva segura para dado corrompido.

**Continua como risco**
- O limite de requisições fica em memória. Na Vercel ele vale por instância e zera quando a instância reinicia; o próximo passo é um store compartilhado (ex.: Upstash Redis).
- O perfil é local: quem tem o aparelho nas mãos pode ler e editar. A comunidade é simulada.
- `style-src-attr 'unsafe-inline'` é liberado para larguras de barras (`style="width:…"`). Só atributos; `<style>` e scripts seguem com nonce.
- Toda página é renderizada por requisição (exigência do nonce), sem cache de CDN para o HTML.
- O plano gratuito da RAWG tem cota mensal: o cache de dados de 1 h reduz, mas não elimina, o consumo.

## Fora do escopo

Backend com banco de dados, contas e login reais, jogadores reais, Feed, chat, notificações, pagamentos, integrações com Steam/PSN/Xbox e qualquer recurso de IA. Ver [`docs/roadmap.md`](docs/roadmap.md).

## Gerar o ZIP de entrega

```bash
git archive --format=zip -o rivaly-fase4.zip HEAD
```

O ZIP sai sem `node_modules`, `.next` e `.env*`. Descompacte e rode `npm install && npm run build && npm run start`.

## Créditos

RIVALY · Guilherme Oliveira Santos · RM576218 · FIAP 2026. Dados de jogos: [RAWG](https://rawg.io). Títulos e artes de jogos pertencem aos seus detentores.
