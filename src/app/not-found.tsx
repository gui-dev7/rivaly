import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <section className="grid min-h-[60dvh] items-center gap-8 md:grid-cols-[auto_1fr]">
      <p className="display text-[9rem] leading-none text-primary md:text-[14rem]" aria-hidden="true">
        404
      </p>
      <div className="max-w-xl">
        <h1 className="display text-5xl md:text-6xl">Essa partida não existe.</h1>
        <p className="mt-4 text-lg text-text-2">
          O link pode ter um erro de digitação, ou a página mudou de lugar. Acontece. Seu Passaporte continua intacto.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink href="/" icon="home">
            Ir para o Início
          </ButtonLink>
          <ButtonLink href="/sobre#mapa" variant="secondary" icon="compass">
            Abrir o mapa do site
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
