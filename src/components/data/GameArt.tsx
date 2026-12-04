import Image from "next/image";
import { cx } from "@/lib/cx";

/**
 * Capa de jogo. Três origens possíveis:
 *   - RAWG (https://media.rawg.io): já vem recortada pelo servidor; carregada
 *     direto da CDN da RAWG (unoptimized), sem gastar a cota de otimização;
 *   - capa local (/assets/covers): otimizada pelo next/image;
 *   - nenhuma: arte da marca com as iniciais (glyph) e uma faixa de cor.
 */
export function GameArt({
  name,
  image,
  art,
  className,
  priority = false,
  sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw",
}: {
  name: string;
  image: string | null;
  art?: { hue: number; glyph: string };
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  if (image) {
    return (
      <div className={cx("relative overflow-hidden bg-surface-2", className)}>
        <Image src={image} alt={`Capa de ${name}`} fill sizes={sizes} priority={priority} unoptimized={image.startsWith("https://")} className="object-cover" />
      </div>
    );
  }
  const glyph = art?.glyph ?? name.slice(0, 2).toUpperCase();
  return (
    <div className={cx("relative flex items-end overflow-hidden bg-surface-2 p-3", className)} role="img" aria-label={`Arte de ${name}`}>
      <span className="pointer-events-none absolute -top-4 right-1 display text-[7rem] leading-none text-surface-3 select-none" aria-hidden="true">
        {glyph}
      </span>
      <span className="absolute inset-x-0 top-0 h-1 bg-primary" aria-hidden="true" />
      <span className="relative display text-3xl text-bone">{glyph}</span>
    </div>
  );
}
