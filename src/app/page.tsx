import Link from "next/link";
import { RivalyMark } from "@/components/icons/Icon";
import { SimulatedBadge } from "@/components/layout/Badges";
import { RankingPreview, TrendingGames } from "@/components/sections/HomeSections";
import { ButtonLink } from "@/components/ui/Button";
import { PRESENTATION_VIDEO_URL, youtubeEmbed } from "@/config/site";

const CHAIN = [
  { step: "01", title: "Passaporte", text: "Jogos, horários, função, rank e estilo. Quem você é como jogador, num registro só." },
  { step: "02", title: "DNA Gamer", text: "Dez perguntas viram seis atributos e um arquétipo." },
  { step: "03", title: "Squads", text: "Sete fatores ponderados dizem com quem você combina, com a conta à mostra." },
  { step: "04", title: "Arena e Clãs", text: "Duelos com rating no estilo Elo e clãs que avaliam a sua candidatura." },
];

export default function HomePage() {
  const embed = PRESENTATION_VIDEO_URL ? youtubeEmbed(PRESENTATION_VIDEO_URL) : null;

  return (
    <div className="flex flex-col gap-20">
      {/* Herói: a tipografia é o elemento visual. Amarelo com intenção: um bloco e o >< */}
      <section aria-labelledby="hero" className="relative grid items-end gap-10 overflow-x-clip border-b-2 border-line pb-14 lg:grid-cols-[1.5fr_1fr]">
        <RivalyMark size={420} className="pointer-events-none absolute -top-10 -right-10 hidden text-surface-2 lg:block" />
        <div className="relative">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted">Plataforma de identidade gamer</p>
          <h1 id="hero" className="display text-[clamp(4.25rem,17vw,11.5rem)] leading-[0.8] text-bone">
            Find <span className="bg-primary px-2 text-ink">allies.</span>
            <br />
            Meet rivals<span className="text-primary">.</span>
          </h1>
        </div>
        <div className="relative flex flex-col gap-6 lg:pb-3">
          <p className="text-lg leading-relaxed text-text-2">
            A RIVALY junta como você joga num <b className="text-bone">Passaporte Gamer</b> e encontra quem combina com você para jogar junto ou contra. Toda nota mostra a própria conta.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <ButtonLink href="/squads" iconRight="arrow-right">
              Encontrar meu squad
            </ButtonLink>
            <Link href="/perfil" className="inline-flex min-h-11 items-center font-semibold text-bone underline underline-offset-4 hover:text-primary">
              Criar meu Passaporte
            </Link>
          </div>
          <SimulatedBadge />
        </div>
      </section>

      {/* A cadeia de valor, em sequência (não uma grade de "features") */}
      <section aria-labelledby="como" className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2 id="como" className="display text-5xl lg:text-6xl">
          Tudo volta para o Passaporte.
        </h2>
        <ol className="grid gap-0 sm:grid-cols-2">
          {CHAIN.map((item) => (
            <li key={item.step} className="border-l-2 border-line py-4 pr-4 pl-5 hover:border-primary">
              <span className="display text-3xl text-primary">{item.step}</span>
              <h3 className="mt-1 text-lg font-bold">{item.title}</h3>
              <p className="mt-1 text-text-2">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-16 xl:grid-cols-[1fr_1.4fr]">
        <RankingPreview />
        <TrendingGames />
      </div>

      {embed && (
        <section aria-labelledby="video" className="flex flex-col gap-4">
          <h2 id="video" className="display text-5xl">
            A RIVALY em 5 minutos
          </h2>
          <div className="aspect-video w-full border-2 border-line">
            <iframe
              src={embed}
              title="Vídeo de apresentação da RIVALY"
              className="h-full w-full"
              loading="lazy"
              allow="encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </section>
      )}
    </div>
  );
}
