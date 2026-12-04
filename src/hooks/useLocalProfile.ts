"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { progressSnapshot } from "@/lib/domain/achievements";
import { settleRewards } from "@/lib/profile";
import { achievements } from "@/lib/reference";
import { clearRivalyData, readProfile, subscribe, writeProfile, type ReadResult } from "@/lib/storage";
import type { Profile } from "@/types/domain";

/**
 * useLocalProfile — o Passaporte guardado neste navegador.
 *
 * Lê via storage.ts (validado com zod) e acompanha mudanças, inclusive de
 * outra aba. No servidor e no primeiro render o estado é "loading": o
 * LocalStorage só existe no navegador, então a tela espera em vez de
 * piscar "sem perfil".
 *
 *   const { status, profile, progress, update, reset } = useLocalProfile();
 *   update((p) => addToLibrary(p, game));
 */

const SERVER_SNAPSHOT: ReadResult = { profile: null, status: "unavailable" };
const noopSubscribe = () => () => {};

export type ProfileStatus = "loading" | "empty" | "ready" | "corrupted" | "unavailable";

/** false no servidor e durante a hidratação; true depois (padrão do React). */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function useLocalProfile() {
  const snapshot = useSyncExternalStore(subscribe, readProfile, () => SERVER_SNAPSHOT);
  const hydrated = useHydrated();

  const status: ProfileStatus = !hydrated
    ? "loading"
    : snapshot.status === "ok"
      ? "ready"
      : snapshot.status === "empty"
        ? "empty"
        : snapshot.status;

  const profile = snapshot.profile;

  const progress = useMemo(() => (profile ? progressSnapshot(profile, achievements) : null), [profile]);

  /**
   * Aplica uma mudança pura no perfil, acerta as recompensas (conquistas,
   * Passaporte 100%) e grava. Devolve as conquistas recém-desbloqueadas.
   */
  const update = useCallback((change: (current: Profile) => Profile): { ok: boolean; newlyUnlocked: string[] } => {
    const current = readProfile().profile;
    if (!current) return { ok: false, newlyUnlocked: [] };
    const settled = settleRewards(change(current));
    return { ok: writeProfile(settled.profile), newlyUnlocked: settled.newlyUnlocked };
  }, []);

  /** Grava um perfil inteiro (criação, perfil de demonstração). */
  const replace = useCallback((next: Profile) => {
    const settled = settleRewards(next);
    return { ok: writeProfile(settled.profile), newlyUnlocked: settled.newlyUnlocked };
  }, []);

  const reset = useCallback(() => clearRivalyData(), []);

  return { status, profile, progress, update, replace, reset };
}
