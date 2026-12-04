# Arquitetura da Fase 4

## Fluxo dos dados

```mermaid
flowchart LR
  subgraph Navegador
    UI["Páginas (Server Components)\n+ seções 'use client'"]
    HOOK["useApi\nfetch + async/await + useEffect"]
    LS[("LocalStorage\nrivaly:profile\n(storage.ts + zod)")]
    DOM["Domínio puro\nlib/domain (DNA, duelo)"]
  end

  subgraph "Servidor (Next.js)"
    PROXY["proxy.ts\nCSP com nonce"]
    RH["Route Handlers\n/api/*  (zod, limite, http.ts)"]
    RAWGTS["server/rawg.ts\nimport 'server-only'"]
    DS["server/data-source.ts\nJSON semeados + zod"]
    DOMS["Domínio puro\nlib/domain (compatibilidade,\nElo, comunidade)"]
  end

  RAWG[("RAWG API\napi.rawg.io")]
  JSON[("src/data/*.json")]

  UI --> HOOK -->|"GET/POST /api/*"| RH
  UI <--> LS
  UI --> DOM
  PROXY -.->|cabeçalho CSP| UI
  RH --> RAWGTS -->|"chave só aqui\ntimeout 8 s, cache 1 h"| RAWG
  RAWGTS -->|"falhou ou sem chave"| JSON
  RH --> DS --> JSON
  RH --> DOMS
```

O navegador **só fala com a própria API** (`connect-src 'self'`). A RAWG e a chave dela nunca chegam ao cliente.

## Camadas

| Camada | Pasta | Regra |
|---|---|---|
| Domínio | `src/lib/domain` | Funções puras e tipadas: sem React, sem I/O, sem `Math.random()`. Recebem os dados de referência como parâmetro. Rodam no servidor, no navegador e nos testes. |
| Servidor | `src/server` | Só no servidor (`import "server-only"` onde há segredo). Fala com a RAWG, lê os JSON, limita requisições e monta respostas. |
| API | `src/app/api/*/route.ts` | Uma camada fina: valida a entrada (zod), chama servidor e domínio e responde com o contrato. |
| UI | `src/components`, `src/app/**/page.tsx` | Páginas são Server Components (metadata, layout, conteúdo fixo); seções com dados são Client Components com `useApi`. |
| Dados no cliente | `src/hooks`, `src/lib/storage.ts`, `src/lib/profile.ts` | `useApi` para a API; `useLocalProfile` para o Passaporte local; mudanças de perfil são funções puras. |
| Validação | `src/lib/validation/schemas.ts` | Um lugar só para os schemas (semente, entrada da API, perfil local); os tipos saem dali. |

## Contrato da API

```ts
// sucesso
{ data: T, meta: { source: "rawg" | "local" | "seed", total?, page?, pageSize?, week? } }
// erro (status 400, 404, 413, 415, 429, 502 ou 500)
{ error: { code: string, message: string } }
```

- `Cache-Control`: dados semeados `s-maxage=300`; catálogo da RAWG `s-maxage=3600`; erros e POST `no-store`.
- Erros nunca trazem stack trace. Erro inesperado vira 500 genérico, e o log registra só o tipo do erro.
- `ENABLE_FAULT_INJECTION=true` liga `?simulate=slow|error`, para demonstrar os estados de carregamento e de erro.

## Segurança em camadas

1. **Proxy** (`src/proxy.ts`): CSP com nonce novo a cada requisição de página.
2. **Cabeçalhos fixos** (`next.config.ts`): `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS e COOP. A API recebe `default-src 'none'`.
3. **Entrada**: zod em toda rota, com allowlist de ids, limites de tamanho e regex restritas.
4. **Segredo**: `RAWG_API_KEY` só em `server/rawg.ts`.
5. **Saída**: DTOs próprios (nunca o JSON cru da RAWG) e JSX (escape automático, sem injeção de HTML).
6. **Abuso**: limite por IP nas rotas que gastam a cota da RAWG.
7. **Cliente**: LocalStorage revalidado a cada leitura, e só `storage.ts` toca nele.
