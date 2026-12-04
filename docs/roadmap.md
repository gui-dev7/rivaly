# Roteiro da RIVALY

O que cada fase entregou e o que continua no futuro. As próximas etapas estão ordenadas por dependência técnica: quase tudo o que falta depende de um backend com contas reais.

## Entregue na V2 (comunidade simulada)

- [x] Sessão de squad, pós-partida (Aliado, Rival, Neutro), Arena com rating Elo, Clãs, Feed e convites, tudo simulado e determinístico.

## Entregue na V3 (organização, matemática e agenda)

- [x] `formulas.js` com funções de 1º e 2º grau e Bhaskara; Agenda da semana como matriz 7 × 5; HUD do nível.

## Entregue na Fase 4 (nova base)

- [x] Next.js 16 (App Router) + React 19 + TypeScript `strict` + Tailwind CSS 4, com os tokens da marca.
- [x] API própria em Route Handlers: catálogo da RAWG com reserva local e API simulada da comunidade, com contrato `{ data, meta }` / `{ error }`.
- [x] Domínio portado para TypeScript com teste de paridade (compatibilidade, XP, Elo, comunidade, DNA, emblema).
- [x] Squad Finder com breakdown dos 7 fatores; tabela de pontuação e duelos na Arena; clãs com candidatura explicada; DNA Gamer, conquistas e biblioteca no Passaporte.
- [x] Segurança: CSP com nonce, validação com zod em toda rota, limite de requisições, chave só no servidor.
- [x] Avatares gerados no próprio site (sem DiceBear).

Ficaram na tag `v3.0.0` e voltam depois, se fizerem sentido: Feed simulado, sessões de squad com pós-partida, Agenda 7 × 5, Clã vs Clã, criação e gestão de clã com editor de emblema, tour guiado e temas de cor.

## Ainda não implementado

### Backend e contas
- [ ] Banco de dados para usuários, perfis, conquistas, XP e progresso.
- [ ] Contas reais com login (Google ou Microsoft, OAuth com PKCE) e sincronização entre aparelhos.
- [ ] Limite de requisições com store compartilhado (Redis), regras de jogo (rating, XP) calculadas no servidor.

### Social de verdade
- [ ] Jogadores reais, amigos, convites e Feed com posts, reações e comentários.
- [ ] Chat em tempo real, status ao vivo e lobby entre amigos.

### Conteúdo e integrações
- [ ] Avaliações de jogos no estilo Letterboxd e clipes de jogadas.
- [ ] Sincronização de biblioteca com Steam, PlayStation e Xbox; contas Riot, Epic, Discord e Twitch.

### Inteligência artificial (fora do escopo da Fase 4)
- [ ] Recomendações que leem o Passaporte e sugerem o próximo jogo.
- [ ] Pesos da compatibilidade aprendidos a partir das avaliações pós-partida (hoje os 7 pesos são fixos).
- [ ] Moderação de texto com revisão humana; login de risco; chatbot de dúvidas.
