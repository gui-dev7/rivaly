import type { Metadata } from "next";
import Link from "next/link";
import pkg from "../../../package.json";
import { Icon } from "@/components/icons/Icon";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { CREDITS, DYNAMIC_ROUTES, NAV } from "@/config/site";
import { roadmap } from "@/lib/reference";

export const metadata: Metadata = {
  title: "Sobre",
  description: "O que é a RIVALY, a stack, a comunidade simulada, a origem dos dados, o mapa do site e o que ainda não foi implementado.",
};

const STACK = [
  ["Next.js", pkg.dependencies.next, "App Router, Route Handlers e proxy com CSP"],
  ["React", pkg.dependencies.react, "Componentes, useState e useEffect"],
  ["TypeScript", pkg.devDependencies.typescript, "strict: true"],
  ["Tailwind CSS", pkg.devDependencies.tailwindcss, "Tokens da marca no @theme"],
  ["zod", pkg.dependencies.zod, "Validação no servidor, no storage e nos formulários"],
  ["Vitest", pkg.devDependencies.vitest, "Testes do domínio, da API e do storage"],
] as const;

const NOT_YET = [
  ...roadmap.map((item) => ({ title: item.title, text: item.text })),
  { title: "Feed da comunidade", text: "Posts, reações e comentários entre pessoas reais. Existiu como simulação na V3 e volta quando houver contas reais." },
  { title: "Contas e login", text: "Hoje o Passaporte vive só neste navegador. Contas reais dependem de um backend com banco de dados." },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-16">
      <PageHeader
        eyebrow="Projeto"
        title="Sobre a RIVALY"
        lede="Uma plataforma de identidade gamer: o Passaporte reúne quem você é como jogador e usa isso para encontrar aliados e rivais. Find allies. Meet rivals."
      />

      <section aria-labelledby="problema" className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2 id="problema" className="display text-5xl">
          O problema
        </h2>
        <div className="flex max-w-prose flex-col gap-4 text-lg leading-relaxed text-text-2">
          <p>
            Achar gente para jogar ainda é sorte: fila aleatória, grupo de mensagem lotado, alguém que joga em outro horário ou num ritmo completamente diferente do seu.
          </p>
          <p>
            A RIVALY transforma o seu jeito de jogar (jogos, rank, horários, função, estilo e DNA Gamer) num <b className="text-bone">Passaporte</b> e compara esse
            Passaporte com o de outros jogadores. Cada nota mostra a própria conta: você vê onde combinam e onde não.
          </p>
        </div>
      </section>

      <section aria-labelledby="stack" className="flex flex-col gap-4">
        <h2 id="stack" className="display text-5xl">
          Stack
        </h2>
        <ul className="grid gap-px border-2 border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {STACK.map(([name, version, note]) => (
            <li key={name} className="bg-surface p-4">
              <p className="font-bold">
                {name} <span className="font-mono text-sm text-primary">{version}</span>
              </p>
              <p className="text-sm text-muted">{note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="comunidade" aria-labelledby="comunidade-titulo" className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2 id="comunidade-titulo" className="display text-5xl">
          Comunidade simulada
        </h2>
        <div className="flex max-w-prose flex-col gap-4 text-text-2">
          <p>
            Os <b className="text-bone">33 jogadores e 7 clãs</b> não são pessoas reais. Eles vêm de dados semeados (a &quot;API simulada&quot; em <code className="font-mono text-primary">/api</code>), e tudo o que &quot;fazem&quot; sai de
            regras explícitas:
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>o rating de cada jogador é derivado do rank, da reputação e da experiência, com a conta na página dele;</li>
            <li>a temporada da Arena e os pontos dos clãs usam sorteios determinísticos (semente: jogador, semana ISO e entidade). Nada de Math.random();</li>
            <li>um clã decide a sua candidatura somando pontos, e mostra cada motivo do aceite ou da recusa.</li>
          </ul>
          <p>O mesmo cenário sempre dá o mesmo resultado. Dá para auditar.</p>
        </div>
      </section>

      <section id="dados" aria-labelledby="dados-titulo" className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2 id="dados-titulo" className="display text-5xl">
          De onde vêm os dados
        </h2>
        <dl className="flex max-w-prose flex-col gap-5 text-text-2">
          <div>
            <dt className="flex items-center gap-2 font-bold text-bone">
              <Badge tone="success">Dados: RAWG</Badge> Catálogo de jogos
            </dt>
            <dd className="mt-1">
              Vem da{" "}
              <a href="https://rawg.io" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">
                RAWG
              </a>{" "}
              quando o servidor tem uma chave configurada. A chave fica só no servidor; o navegador fala apenas com a API da RIVALY.
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 font-bold text-bone">
              <Badge tone="warning">Catálogo local</Badge> Reserva
            </dt>
            <dd className="mt-1">Sem chave, sem rede ou com a RAWG fora do ar, a RIVALY usa um catálogo próprio com 32 jogos. A tela sempre diz qual das duas origens está em uso.</dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 font-bold text-bone">
              <Badge>Seu navegador</Badge> Passaporte
            </dt>
            <dd className="mt-1">Seu perfil fica no armazenamento local deste navegador. Não há conta, senha nem servidor guardando seus dados. Exportar e apagar estão em Meu Passaporte.</dd>
          </div>
        </dl>
      </section>

      <section id="mapa" aria-labelledby="mapa-titulo" className="flex flex-col gap-4">
        <h2 id="mapa-titulo" className="display text-5xl">
          Mapa do site
        </h2>
        <nav aria-labelledby="mapa-titulo">
          <ul className="grid gap-px border-2 border-line bg-line md:grid-cols-2">
            {NAV.map((item) => (
              <li key={item.href} className="bg-surface">
                <Link href={item.href} className="flex min-h-16 items-start gap-3 p-4 hover:text-primary">
                  <Icon name={item.icon} size={22} className="mt-0.5 shrink-0 text-primary" />
                  <span>
                    <span className="block font-bold">
                      {item.label} <span className="font-mono text-xs text-muted">{item.href}</span>
                    </span>
                    <span className="text-sm text-text-2">{item.description}</span>
                  </span>
                </Link>
              </li>
            ))}
            {DYNAMIC_ROUTES.map((route) => (
              <li key={route.pattern} className="bg-surface">
                <Link href={route.example} className="flex min-h-16 items-start gap-3 p-4 hover:text-primary">
                  <Icon name="arrow-right" size={22} className="mt-0.5 shrink-0 text-muted" />
                  <span>
                    <span className="block font-bold">
                      <span className="font-mono text-sm">{route.pattern}</span>
                    </span>
                    <span className="text-sm text-text-2">
                      {route.description} Exemplo: <span className="font-mono">{route.example}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section aria-labelledby="roteiro" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="roteiro" className="display text-5xl">
            Roteiro
          </h2>
          <Badge tone="warning">Ainda não implementado</Badge>
        </div>
        <p className="max-w-prose text-text-2">Nada daqui aparece como botão no produto. São os próximos passos, honestamente fora desta versão.</p>
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {NOT_YET.map((item) => (
            <li key={item.title} className="border-2 border-dashed border-line-strong p-4">
              <p className="font-bold">{item.title}</p>
              <p className="mt-1 text-sm text-text-2">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="creditos" className="border-t-2 border-line pt-8">
        <h2 id="creditos" className="display text-4xl">
          Créditos
        </h2>
        <p className="mt-2 text-text-2">
          {CREDITS.author} · {CREDITS.rm} · {CREDITS.school} {CREDITS.year}. Projeto individual &quot;Happy Game&quot;, Fase 4.
        </p>
        <p className="mt-1 text-sm text-muted">Títulos e artes de jogos pertencem aos seus detentores. Dados de jogos: RAWG.</p>
      </section>
    </div>
  );
}
