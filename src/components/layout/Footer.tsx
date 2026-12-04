import Link from "next/link";
import { CREDITS, NAV, SITE } from "@/config/site";
import { RivalyMark } from "@/components/icons/Icon";
import { SimulatedBadge } from "./Badges";

/** Rodapé de todas as páginas: créditos, atribuição da RAWG e o selo de comunidade simulada. */
export function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-line bg-elevated pb-24 lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr_1fr] md:px-8">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2">
            <RivalyMark size={22} className="text-primary" />
            <span className="display text-3xl">RIVALY</span>
          </p>
          <p className="font-semibold text-primary">{SITE.tagline}</p>
          <SimulatedBadge />
        </div>
        <nav aria-label="Rodapé">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted">Páginas</h2>
          <ul className="grid grid-cols-2 gap-x-4">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center text-text-2 hover:text-primary">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-2 text-sm text-text-2">
          <h2 className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted">Dados</h2>
          <p>
            Dados de jogos:{" "}
            <a href="https://rawg.io" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-strong">
              RAWG
            </a>
            . Sem a chave, o catálogo local da RIVALY.
          </p>
          <p>Seu Passaporte fica salvo só neste navegador.</p>
          <Link href="/sobre#dados" className="inline-flex min-h-11 items-center font-semibold text-bone underline underline-offset-4 hover:text-primary">
            De onde vêm os dados
          </Link>
        </div>
      </div>
      <div className="border-t border-line-soft">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-muted md:px-8">
          {CREDITS.line} ·{" "}
          <Link href="/sobre" className="underline underline-offset-4 hover:text-primary">
            Sobre o projeto
          </Link>
          . Títulos e artes de jogos pertencem aos seus detentores.
        </p>
      </div>
    </footer>
  );
}
