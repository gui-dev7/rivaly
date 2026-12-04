"use client";

import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { decideApplication } from "@/lib/domain/community";
import { currentWeekKey } from "@/lib/domain/rng";
import { leaveClan, profileQuery, recordApplication } from "@/lib/profile";
import { DOMAIN, catalog, gameById, gameTitle, languageLabel, playstyleLabel, rankLabel, regionLabel, squadGameFor, toGameSummary } from "@/lib/reference";
import { GameCard } from "@/components/cards/GameCard";
import { ApplicationMessage } from "@/lib/validation/schemas";
import type { ClanDetail, Decision } from "@/types/domain";
import { Avatar } from "@/components/data/Avatar";
import { Emblem } from "@/components/data/Emblem";
import { DataSourceBadge } from "@/components/layout/Badges";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ErrorState, Meter, Skeleton } from "@/components/ui/Feedback";
import { TextArea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

const ROLE_LABEL = { leader: "Líder", officer: "Oficial", member: "Membro" } as const;

export function ClanDetailView({ tag }: { tag: string }) {
  const { profile, progress, update, status: profileStatus } = useLocalProfile();
  const url = profileStatus === "loading" ? null : `/api/clans/${tag}${profile ? `?${profileQuery(profile)}` : ""}`;
  const { status, data: clan, meta, error, retry } = useApi<ClanDetail>(url);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState("");
  const [decision, setDecision] = useState<Decision | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  if (status === "loading" || status === "idle") {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }
  if (status === "error" || !clan) return <ErrorState message={error?.message ?? "Não conseguimos carregar este clã."} onRetry={retry} />;

  const isMine = profile?.clan?.tag === clan.tag;
  const otherClan = profile?.clan && !isMine ? profile.clan.tag : null;

  function apply() {
    if (!profile || !progress || !clan) return;
    const parsed = ApplicationMessage.safeParse(message);
    if (!parsed.success) {
      setMessageError(parsed.error.issues[0].message);
      document.getElementById("candidatura")?.focus();
      return;
    }
    setMessageError("");
    const userGames = [...new Set([...profile.games, ...profile.library.map((entry) => squadGameFor(entry.slug, entry.name)).filter((id): id is string => Boolean(id))])];
    const result = decideApplication(
      {
        clan,
        profile,
        reputation: progress.reputation,
        compatibility: clan.compatibility ?? 0,
        rosterSize: clan.members,
        message: parsed.data,
        userGames,
        week: currentWeekKey(),
      },
      DOMAIN,
    );
    setDecision(result);
    update((current) => recordApplication(current, clan.tag, result, clan.policy === "open" ? "open" : "application"));
  }

  return (
    <article className="flex flex-col gap-10">
      <header className="grid gap-6 border-b-2 border-line pb-8 md:grid-cols-[auto_1fr_auto] md:items-center">
        <Emblem tag={clan.tag} emblem={clan.emblem} size={128} title={`Emblema do clã ${clan.name}`} />
        <div>
          <p className="text-sm font-semibold text-primary">
            [{clan.tag}] · Nível {clan.level}
          </p>
          <h1 className="display text-6xl md:text-7xl">{clan.name}</h1>
          <p className="mt-2 text-lg text-text-2 italic">“{clan.motto}”</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge tone={clan.policy === "open" ? "success" : clan.policy === "application" ? "primary" : "neutral"}>{catalog.clanPolicies[clan.policy]?.label}</Badge>
            <Badge>{playstyleLabel(clan.playstyle)}</Badge>
            <Badge>{regionLabel(clan.region)}</Badge>
            {isMine && <Badge tone="solid">Seu clã</Badge>}
          </div>
        </div>
        <DataSourceBadge source={meta?.source} />
      </header>

      <dl className="grid grid-cols-2 gap-px border-2 border-line bg-line md:grid-cols-4">
        <Stat term="Membros" value={`${clan.members}/${clan.capacity}`} />
        <Stat term="Rating (top 3)" value={String(clan.top3Rating)} />
        <Stat term="Rating médio" value={String(clan.averageRating)} />
        <Stat term="Pontos na semana" value={String(clan.weekPoints)} />
      </dl>

      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="elenco" className="flex flex-col gap-3">
          <h2 id="elenco" className="display text-4xl">
            Elenco
          </h2>
          <ul className="flex flex-col border-2 border-line">
            {clan.roster.map((member) => (
              <li key={member.handle} className="flex items-center gap-3 border-b border-line-soft p-3 last:border-b-0">
                <Avatar name={member.nickname} size={40} />
                <div className="min-w-0 flex-1">
                  <Link href={`/jogadores/${member.handle}`} className="font-semibold hover:text-primary">
                    {member.nickname}
                  </Link>
                  <p className="text-sm text-muted">
                    {ROLE_LABEL[member.role]} · {rankLabel(member.rank)}
                  </p>
                </div>
                <span className="tabular text-text-2">{member.rating}</span>
              </li>
            ))}
            {isMine && profile && (
              <li className="flex items-center gap-3 bg-primary/10 p-3">
                <Avatar name={profile.nick} size={40} highlight />
                <div className="flex-1">
                  <p className="font-semibold text-primary">{profile.nick} (você)</p>
                  <p className="text-sm text-muted">Membro</p>
                </div>
                <span className="tabular text-text-2">{profile.arena.rating}</span>
              </li>
            )}
          </ul>
          <p className="text-sm text-muted">
            Jogos foco: {clan.focusGames.map(gameTitle).join(", ")} · Idiomas: {clan.languages.map(languageLabel).join(", ")}
          </p>
        </section>

        <section aria-labelledby="entrar" className="flex h-fit flex-col gap-4 border-2 border-line bg-surface p-5">
          <h2 id="entrar" className="display text-4xl">
            {isMine ? "Você está aqui" : "Entrar no clã"}
          </h2>
          <ul className="flex flex-col gap-1 text-sm text-text-2">
            <li>Rank mínimo: {rankLabel(clan.minRank)}</li>
            <li>Reputação mínima: {clan.minReputation}</li>
            <li>{catalog.clanPolicies[clan.policy]?.hint}</li>
          </ul>

          {clan.compatibility !== undefined && (
            <div className="flex flex-col gap-1.5">
              <p className="flex justify-between text-sm">
                <span className="text-muted">Compatibilidade com o elenco</span>
                <b className="text-primary tabular">{clan.compatibility}%</b>
              </p>
              <Meter value={clan.compatibility} label={`Compatibilidade com o elenco: ${clan.compatibility}%`} />
              {progress && <p className="text-xs text-muted">Sua reputação: {progress.reputation}</p>}
            </div>
          )}

          {profileStatus !== "loading" && !profile && (
            <ButtonLink href="/perfil" icon="id">
              Criar meu Passaporte para entrar
            </ButtonLink>
          )}

          {profile && isMine && (
            <Button variant="danger" icon="close" onClick={() => setConfirmLeave(true)}>
              Sair do clã
            </Button>
          )}

          {profile && otherClan && (
            <p className="border-l-4 border-warning bg-warning/10 px-3 py-2 text-sm">
              Você já está no [{otherClan}]. Um clã por vez:{" "}
              <Link href={`/clas/${otherClan.toLowerCase()}`} className="font-semibold underline underline-offset-4">
                saia dele
              </Link>{" "}
              para entrar em outro.
            </p>
          )}

          {profile && !profile.clan && clan.policy === "invite" && (
            <p className="text-sm text-text-2">Este clã é fechado: só entra quem recebe convite de um membro. Convites entre jogadores reais estão no roteiro.</p>
          )}

          {profile && !profile.clan && clan.policy === "open" && (
            <Button icon="shield" onClick={apply}>
              Entrar no clã
            </Button>
          )}

          {profile && !profile.clan && clan.policy === "application" && (
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                apply();
              }}
            >
              <TextArea
                id="candidatura"
                label="Mensagem para o líder (opcional)"
                hint="Falar do clã ou dos jogos foco ajuda. Até 280 caracteres."
                error={messageError}
                maxLength={280}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />
              <Button type="submit" icon="flag">
                Enviar candidatura
              </Button>
            </form>
          )}

          {decision && (
            <div role="status" className={`border-2 p-4 ${decision.decision === "accepted" ? "border-success bg-success/10" : "border-danger bg-danger/10"}`}>
              <p className="text-lg font-bold">{decision.summary}</p>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {decision.reasons.map((reason) => (
                  <li key={reason.text} className="flex gap-2">
                    <span className={reason.ok ? "text-success" : "text-danger"} aria-hidden="true">
                      {reason.ok ? "✓" : "✕"}
                    </span>
                    <span className="text-text-2">{reason.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <section aria-labelledby="jogos-foco" className="flex flex-col gap-3">
        <h2 id="jogos-foco" className="display text-4xl">
          Jogos foco
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {clan.focusGames.map((id) => {
            const game = gameById(id);
            return game ? (
              <li key={id}>
                <GameCard game={toGameSummary(game)} />
              </li>
            ) : null;
          })}
        </ul>
      </section>

      {clan.compatibilityFactors && (
        <section aria-labelledby="fatores" className="flex flex-col gap-3">
          <h2 id="fatores" className="display text-4xl">
            Onde vocês combinam
          </h2>
          <p className="text-sm text-muted">Pontos médios por fator, entre você e os {clan.roster.length} membros.</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {clan.compatibilityFactors.map((factor) => (
              <li key={factor.key} className="border-2 border-line bg-surface p-3">
                <p className="flex justify-between text-sm">
                  <span>{factor.label}</span>
                  <b className="tabular">
                    {factor.earned.toLocaleString("pt-BR")} / {factor.weight}
                  </b>
                </p>
                <Meter value={(factor.earned / factor.weight) * 100} className="mt-2" label={`${factor.label}: ${factor.earned} de ${factor.weight}`} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        title={`Sair do [${clan.tag}]?`}
        description="Você pode se candidatar de novo depois, mas a decisão do clã pode ser outra."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmLeave(false)}>
              Continuar no clã
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                update(leaveClan);
                setConfirmLeave(false);
                setDecision(null);
              }}
            >
              Sair do clã
            </Button>
          </>
        }
      >
        <p className="text-text-2">Você deixa de aparecer no elenco e o selo do clã sai do seu Passaporte.</p>
      </Modal>
    </article>
  );
}

function Stat({ term, value }: { term: string; value: string }) {
  return (
    <div className="bg-surface p-4">
      <dt className="text-xs uppercase tracking-wider text-muted">{term}</dt>
      <dd className="display mt-1 text-4xl tabular">{value}</dd>
    </div>
  );
}
