"use client";

import type { ReactNode } from "react";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { demoProfile } from "@/lib/profile";
import type { Profile } from "@/types/domain";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, Loader } from "@/components/ui/Feedback";

/**
 * Telas que dependem do Passaporte: sem perfil, mostram o estado vazio com
 * "Criar meu Passaporte" e o atalho do perfil de demonstração.
 */
export function ProfileGate({ why, children }: { why: string; children: (profile: Profile) => ReactNode }) {
  const { status, profile, replace } = useLocalProfile();

  if (status === "loading") return <Loader label="Lendo o seu Passaporte" />;
  if (status === "ready" && profile) return <>{children(profile)}</>;

  const corrupted = status === "corrupted";
  return (
    <EmptyState
      icon="id"
      title={corrupted ? "Seu Passaporte local não pôde ser lido" : "Você ainda não tem um Passaporte"}
      text={
        corrupted
          ? "O dado salvo neste navegador está incompleto ou foi alterado. Crie o Passaporte de novo ou use o perfil de demonstração."
          : `${why} Ele fica salvo só neste navegador, sem conta e sem senha.`
      }
      action={
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/perfil" icon="id">
            Criar meu Passaporte
          </ButtonLink>
          <Button variant="secondary" icon="play" onClick={() => replace(demoProfile())}>
            Usar perfil de demonstração
          </Button>
        </div>
      }
    />
  );
}
