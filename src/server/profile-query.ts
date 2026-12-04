import "server-only";

import type { z } from "zod";
import type { ProfileLike } from "@/lib/domain/community";
import type { ProfileQuery } from "@/lib/validation/schemas";

/**
 * O perfil é local (LocalStorage). Para mostrar "compatibilidade com você",
 * o navegador manda só os campos que o motor usa, já validados pelo zod:
 * ?game=valorant&rank=Gold&schedule=night&playstyle=competitive&roles=support&langs=pt&voice=true
 * Nada disso é gravado no servidor.
 */
export function profileFromQuery(query: z.infer<typeof ProfileQuery>): ProfileLike {
  return {
    mainGame: query.game ?? null,
    rank: query.rank,
    schedules: query.schedule ? [query.schedule] : [],
    playstyle: query.playstyle,
    roles: query.roles ?? [],
    languages: query.langs ?? [],
    voiceChat: query.voice ?? "any",
  };
}
