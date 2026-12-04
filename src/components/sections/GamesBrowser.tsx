"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useApi } from "@/hooks/useApi";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { addToLibrary } from "@/lib/profile";
import { GENRE_FILTERS, PLATFORM_FILTERS, SORT_OPTIONS } from "@/lib/reference";
import type { GameSummary } from "@/types/domain";
import { GameCard, GameCardSkeleton } from "@/components/cards/GameCard";
import { DataSourceBadge } from "@/components/layout/Badges";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { SelectField, TextField } from "@/components/ui/Field";

const PAGE_SIZE = 12;

/**
 * Catálogo com busca (debounce de 300 ms), filtros e paginação na URL:
 * /jogos?q=elden&genre=action&platform=pc&sort=rating&page=2
 * Compartilhar o link mostra a mesma lista; voltar e avançar funcionam.
 */
export function GamesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { profile, update } = useLocalProfile();
  const [message, setMessage] = useState("");

  const q = params.get("q") ?? "";
  const genre = params.get("genre") ?? "";
  const platform = params.get("platform") ?? "";
  const sort = params.get("sort") ?? "popular";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const simulate = params.get("simulate") ?? "";

  // O texto digitado vive no estado; a URL só muda depois da pausa de 300 ms.
  const [text, setText] = useState(q);
  const debounced = useDebouncedValue(text.trim(), 300);

  function setParams(next: Record<string, string>, resetPage = true) {
    const merged = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value);
      else merged.delete(key);
    }
    if (resetPage) merged.delete("page");
    const query = merged.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  useEffect(() => {
    if (debounced === q) return;
    const merged = new URLSearchParams(params.toString());
    if (debounced) merged.set("q", debounced);
    else merged.delete("q");
    merged.delete("page");
    const query = merged.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [debounced, q, params, pathname, router]);

  const api = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE), sort });
  if (q) api.set("search", q);
  if (genre) api.set("genre", genre);
  if (platform) api.set("platform", platform);
  if (simulate) api.set("simulate", simulate);
  const { status, data, meta, error, retry } = useApi<GameSummary[]>(`/api/games?${api.toString()}`);

  const total = meta?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const library = new Set(profile?.library.map((entry) => entry.slug) ?? []);

  function add(game: GameSummary) {
    if (!profile) {
      setMessage("Crie seu Passaporte em Meu Passaporte para montar a biblioteca.");
      return;
    }
    const result = update((current) => addToLibrary(current, game));
    const unlocked = result.newlyUnlocked.length ? ` Conquista desbloqueada!` : "";
    setMessage(result.ok ? `${game.name} entrou na sua biblioteca. +50 XP.${unlocked}` : "Não deu para salvar agora. Tente de novo.");
  }

  return (
    <div className="flex flex-col gap-6">
      <form role="search" className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_1fr]" onSubmit={(event) => event.preventDefault()}>
        <TextField
          id="busca"
          label="Buscar jogo"
          type="search"
          placeholder="Ex.: Elden Ring"
          value={text}
          maxLength={60}
          autoComplete="off"
          onChange={(event) => setText(event.target.value)}
        />
        <SelectField
          id="genero"
          label="Gênero"
          value={genre}
          onChange={(event) => setParams({ genre: event.target.value })}
          options={[{ value: "", label: "Todos" }, ...GENRE_FILTERS.map((item) => ({ value: item.slug, label: item.label }))]}
        />
        <SelectField
          id="plataforma"
          label="Plataforma"
          value={platform}
          onChange={(event) => setParams({ platform: event.target.value })}
          options={[{ value: "", label: "Todas" }, ...PLATFORM_FILTERS.map((item) => ({ value: item.id, label: item.label }))]}
        />
        <SelectField
          id="ordem"
          label="Ordenar por"
          value={sort}
          onChange={(event) => setParams({ sort: event.target.value === "popular" ? "" : event.target.value })}
          options={SORT_OPTIONS.map((item) => ({ value: item.id, label: item.label }))}
        />
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {status === "loading" ? "Buscando…" : status === "success" ? `${total.toLocaleString("pt-BR")} jogos · página ${page} de ${pages}` : ""}
        </p>
        <DataSourceBadge
          source={meta?.source}
          note={meta?.source === "local" ? "A RAWG não respondeu ou não há chave configurada: catálogo local da RIVALY." : undefined}
        />
      </div>

      {message && (
        <p role="status" className="border-l-4 border-primary bg-primary/10 px-4 py-3 text-sm font-medium">
          {message}
        </p>
      )}

      {status === "loading" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <GameCardSkeleton key={index} />
          ))}
        </div>
      )}
      {status === "error" && <ErrorState message={error?.message ?? "Não conseguimos carregar o catálogo agora. Verifique sua conexão e tente de novo."} onRetry={retry} />}
      {status === "empty" && (
        <EmptyState
          icon="search"
          title="Nenhum jogo com esses filtros"
          text={q ? `Não achamos "${q}". Confira a grafia ou tire um filtro.` : "Tire um filtro para ver mais jogos."}
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setText("");
                router.replace(pathname, { scroll: false });
              }}
            >
              Limpar busca e filtros
            </Button>
          }
        />
      )}
      {status === "success" && data && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.map((game, index) => (
            <li key={game.slug}>
              <GameCard game={game} priority={index < 2} inLibrary={library.has(game.slug)} onAdd={() => add(game)} />
            </li>
          ))}
        </ul>
      )}

      {status === "success" && pages > 1 && (
        <nav aria-label="Paginação" className="flex items-center justify-between gap-3 border-t-2 border-line pt-4">
          <Button variant="secondary" icon="chevron-left" disabled={page <= 1} onClick={() => setParams({ page: String(page - 1) }, false)}>
            Anterior
          </Button>
          <span className="text-sm text-muted tabular">
            Página {page} de {pages}
          </span>
          <Button variant="secondary" iconRight="chevron-right" disabled={page >= pages} onClick={() => setParams({ page: String(page + 1) }, false)}>
            Próxima
          </Button>
        </nav>
      )}
    </div>
  );
}
