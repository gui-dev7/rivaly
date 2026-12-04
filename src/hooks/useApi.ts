"use client";

import { useCallback, useEffect, useState } from "react";
import type { ApiMeta } from "@/types/domain";

/**
 * useApi — busca dados da API da RIVALY com fetch + async/await + useEffect.
 *
 * Todas as telas que mostram dados dinâmicos usam este hook; nenhum
 * componente chama fetch por conta própria.
 *
 *   const { status, data, meta, error, retry } = useApi<GameSummary[]>("/api/games?search=elden");
 *
 * Estados (um de cada vez, nada de vários booleanos soltos):
 *   idle     url = null: nada a buscar ainda
 *   loading  requisição em andamento (a tela mostra skeletons)
 *   success  chegou dado
 *   empty    chegou uma lista vazia (a tela mostra o estado vazio)
 *   error    falhou (a tela mostra a mensagem e o botão "Tentar de novo")
 *
 * Cada requisição tem uma CHAVE (método + URL + corpo + tentativa). O
 * resultado guardado diz de qual chave ele é; se a chave atual for outra,
 * o estado é "loading". Assim o efeito só chama setState quando a resposta
 * chega (nada de setState síncrono no efeito), e uma resposta antiga nunca
 * aparece no lugar da nova. Trocar a URL também cancela a requisição
 * anterior com AbortController.
 */

export type ApiStatus = "idle" | "loading" | "success" | "empty" | "error";

export type ApiError = { code: string; message: string };

export type ApiState<T> = {
  status: ApiStatus;
  data: T | null;
  meta: ApiMeta | null;
  error: ApiError | null;
  retry: () => void;
};

type Options = {
  method?: "GET" | "POST";
  /** Corpo do POST (vira JSON). Mudou o corpo, busca de novo. */
  body?: unknown;
};

type Settled<T> = { key: string; status: "success" | "empty" | "error"; data: T | null; meta: ApiMeta | null; error: ApiError | null };

const NETWORK_ERROR: ApiError = {
  code: "network_error",
  message: "Não conseguimos falar com o servidor agora. Verifique sua conexão e tente de novo.",
};

export function useApi<T>(url: string | null, { method = "GET", body }: Options = {}): ApiState<T> {
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  // Incrementar este número muda a chave e dispara o efeito de novo ("Tentar de novo").
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  // O corpo entra na chave como texto: mesmo conteúdo, mesma busca.
  const payload = body === undefined ? undefined : JSON.stringify(body);
  const key = url ? `${method} ${url} ${payload ?? ""} #${attempt}` : null;

  useEffect(() => {
    if (!url || !key) return;
    const controller = new AbortController();

    async function load(target: string, requestKey: string) {
      try {
        const response = await fetch(target, {
          method,
          signal: controller.signal,
          headers: payload ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
          body: payload,
        });
        const json = await response.json();

        if (!response.ok) {
          // A API sempre responde erros como { error: { code, message } }.
          setSettled({ key: requestKey, status: "error", data: null, meta: null, error: json?.error ?? NETWORK_ERROR });
          return;
        }

        const data = json.data as T;
        const isEmpty = Array.isArray(data) && data.length === 0;
        setSettled({ key: requestKey, status: isEmpty ? "empty" : "success", data, meta: json.meta ?? null, error: null });
      } catch (error) {
        // Cancelamento proposital (troca de filtro ou saída da tela): não é erro.
        if (controller.signal.aborted || (error instanceof DOMException && error.name === "AbortError")) return;
        setSettled({ key: requestKey, status: "error", data: null, meta: null, error: NETWORK_ERROR });
      }
    }

    load(url, key);

    // Limpeza: cancela a requisição se a URL mudar ou o componente sair da tela.
    return () => controller.abort();
  }, [url, key, method, payload]);

  if (!key) return { status: "idle", data: null, meta: null, error: null, retry };
  if (!settled || settled.key !== key) return { status: "loading", data: null, meta: null, error: null, retry };
  return { status: settled.status, data: settled.data, meta: settled.meta, error: settled.error, retry };
}
