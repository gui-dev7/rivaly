import "server-only";

/**
 * rate-limit.ts — limite de requisições por IP, janela deslizante em memória.
 *
 * Protege a cota da RAWG (plano gratuito) de um cliente que dispare buscas
 * em loop. LIMITAÇÃO conhecida: em serverless (Vercel), cada instância tem a
 * própria memória, então o limite vale por instância e zera quando ela
 * reinicia. Num produto real, o próximo passo é um store compartilhado
 * (Redis/Upstash) com a mesma interface.
 */

export type RateLimitResult = { ok: boolean; remaining: number; retryAfterSeconds: number };

export function createRateLimiter({ limit, windowMs, now = () => Date.now() }: { limit: number; windowMs: number; now?: () => number }) {
  const hits = new Map<string, number[]>();
  let lastSweep = now();

  function sweep(current: number) {
    // Limpa IPs parados para a memória não crescer sem limite.
    if (current - lastSweep < windowMs) return;
    lastSweep = current;
    for (const [key, times] of hits) {
      const recent = times.filter((time) => current - time < windowMs);
      if (recent.length === 0) hits.delete(key);
      else hits.set(key, recent);
    }
  }

  return {
    check(key: string): RateLimitResult {
      const current = now();
      sweep(current);
      const recent = (hits.get(key) ?? []).filter((time) => current - time < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        const retryAfterSeconds = Math.max(1, Math.ceil((recent[0] + windowMs - current) / 1000));
        return { ok: false, remaining: 0, retryAfterSeconds };
      }
      recent.push(current);
      hits.set(key, recent);
      return { ok: true, remaining: limit - recent.length, retryAfterSeconds: 0 };
    },
    size: () => hits.size,
  };
}

/** Rotas que chamam a RAWG: 40 requisições por minuto por IP. */
export const catalogLimiter = createRateLimiter({ limit: 40, windowMs: 60_000 });
