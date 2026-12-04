/**
 * storage.ts — a ÚNICA porta para o LocalStorage.
 *
 *   - namespace "rivaly:" em todas as chaves;
 *   - SCHEMA_VERSION gravada junto: dado de outra versão não é lido às cegas;
 *   - leitura com try/catch (modo privado, armazenamento bloqueado) e
 *     validação com zod (dado corrompido ou editado à mão cai num padrão
 *     seguro, sem quebrar a tela);
 *   - escrita também validada: nada inválido chega a ser salvo.
 *
 * O perfil é local e só deste navegador: não há conta nem servidor.
 */

import { z } from "zod";
import { ProfileSchema } from "@/lib/validation/schemas";
import type { Profile } from "@/types/domain";

export const NAMESPACE = "rivaly:";
export const SCHEMA_VERSION = 4;
export const PROFILE_KEY = `${NAMESPACE}profile`;

const StoredProfile = z.object({ version: z.literal(SCHEMA_VERSION), profile: ProfileSchema });

const CHANGE_EVENT = "rivaly:storage-change";

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // acesso bloqueado (ex.: cookies de terceiros desligados em iframe)
  }
}

export type ReadResult = { profile: Profile | null; status: "empty" | "ok" | "corrupted" | "unavailable" };

let cache: { raw: string | null; result: ReadResult } | null = null;

/** Lê e valida o perfil. Mesmo texto guardado → mesmo objeto (estável para o React). */
export function readProfile(): ReadResult {
  const store = storage();
  if (!store) return { profile: null, status: "unavailable" };

  let raw: string | null;
  try {
    raw = store.getItem(PROFILE_KEY);
  } catch {
    return { profile: null, status: "unavailable" };
  }
  if (cache && cache.raw === raw) return cache.result;

  let result: ReadResult;
  if (raw === null) {
    result = { profile: null, status: "empty" };
  } else {
    try {
      const parsed = StoredProfile.safeParse(JSON.parse(raw));
      result = parsed.success ? { profile: parsed.data.profile, status: "ok" } : { profile: null, status: "corrupted" };
    } catch {
      result = { profile: null, status: "corrupted" };
    }
  }
  cache = { raw, result };
  return result;
}

/** Valida e grava. Devolve false se o dado for inválido ou o navegador recusar. */
export function writeProfile(profile: Profile): boolean {
  const store = storage();
  const parsed = ProfileSchema.safeParse(profile);
  if (!store || !parsed.success) return false;
  try {
    store.setItem(PROFILE_KEY, JSON.stringify({ version: SCHEMA_VERSION, profile: parsed.data }));
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false; // cota cheia ou armazenamento bloqueado
  }
}

/** Apaga só as chaves da RIVALY (o resto do LocalStorage não é tocado). */
export function clearRivalyData(): void {
  const store = storage();
  if (!store) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < store.length; i += 1) {
      const key = store.key(i);
      if (key?.startsWith(NAMESPACE)) keys.push(key);
    }
    keys.forEach((key) => store.removeItem(key));
  } finally {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
}

/** Avisa quando o perfil muda (nesta aba ou em outra). */
export function subscribe(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(NAMESPACE)) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}
