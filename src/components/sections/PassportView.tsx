"use client";

import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { missingFields } from "@/lib/domain/achievements";
import { arenaTierFor } from "@/lib/domain/elo";
import { createProfile, demoProfile, profileQuery, removeFromLibrary, setDna, updateProfile } from "@/lib/profile";
import { catalog, dna, gameTitle, playstyleLabel, rankLabel, roleLabel } from "@/lib/reference";
import { cx } from "@/lib/cx";
import type { Achievement, PlayerSummary, Profile } from "@/types/domain";
import { PlayerCard, PlayerCardSkeleton } from "@/components/cards/PlayerCard";
import { Icon, type IconName } from "@/components/icons/Icon";
import { Avatar } from "@/components/data/Avatar";
import { GameArt } from "@/components/data/GameArt";
import { XpBar } from "@/components/data/XpBar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, Loader, Meter } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { DnaQuiz } from "./DnaQuiz";
import { ProfileForm } from "./ProfileForm";

const DNA_COLOR: Record<string, string> = {
  competitive: "bg-dna-competitive",
  social: "bg-dna-social",
  explorer: "bg-dna-explorer",
  strategist: "bg-dna-strategist",
  achiever: "bg-dna-achiever",
  collector: "bg-dna-collector",
};

const RARITY_COLOR: Record<string, string> = {
  common: "text-rarity-common border-rarity-common/40",
  uncommon: "text-rarity-uncommon border-rarity-uncommon/40",
  rare: "text-rarity-rare border-rarity-rare/40",
  epic: "text-rarity-epic border-rarity-epic/40",
  legendary: "text-rarity-legendary border-rarity-legendary/40",
};

const KNOWN_ICONS = new Set<string>(["flag", "dna", "controller", "library", "stack", "users", "spark", "shield", "check-circle", "star", "crown", "heart", "trophy", "target", "medal", "gem", "zap", "bolt", "layers", "grid"]);
const iconFor = (name: string): IconName => (KNOWN_ICONS.has(name) ? (name as IconName) : "medal");

export function PassportView() {
  const { status, profile, progress, update, replace, reset } = useLocalProfile();
  const [notice, setNotice] = useState("");

  if (status === "loading") return <Loader label="Lendo o seu Passaporte" />;

  if (!profile || !progress) {
    return (
      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="criar" className="flex flex-col gap-4">
          <h2 id="criar" className="display text-5xl">
            Crie seu Passaporte
          </h2>
          {status === "corrupted" && (
            <p role="alert" className="border-l-4 border-warning bg-warning/10 px-4 py-3 text-sm">
              O Passaporte salvo neste navegador estava incompleto ou foi alterado, e foi ignorado. Crie de novo abaixo.
            </p>
          )}
          <ProfileForm submitLabel="Criar meu Passaporte" onSubmit={(data) => replace(createProfile(data)).ok} />
        </section>
        <aside className="flex h-fit flex-col gap-4 border-2 border-line bg-surface p-5">
          <h2 className="text-lg font-bold">Só quer conhecer?</h2>
          <p className="text-sm text-text-2">O perfil de demonstração já vem com jogos, funções, rank e um pouco de XP. Dá para apagar quando quiser.</p>
          <Button variant="secondary" icon="play" onClick={() => replace(demoProfile())}>
            Usar perfil de demonstração
          </Button>
          <p className="text-xs text-muted">Tudo fica salvo só neste navegador: sem conta, sem senha, sem servidor.</p>
        </aside>
      </div>
    );
  }

  const tier = arenaTierFor(profile.arena.rating, catalog.arenaTiers);
  const archetype = profile.dna ? dna.archetypes.find((item) => item.id === profile.dna?.archetypeId) : null;
  const missing = missingFields(profile);

  return (
    <div className="flex flex-col gap-12">
      {/* Identidade */}
      <section aria-labelledby="identidade" className="grid gap-8 border-b-2 border-line pb-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <Avatar name={profile.nick} size={88} highlight />
            <div>
              <h2 id="identidade" className="display text-6xl">
                {profile.nick}
              </h2>
              <p className="text-text-2">
                {archetype ? archetype.name : "DNA ainda não revelado"} · {rankLabel(profile.rank)} · {playstyleLabel(profile.playstyle)}
                {profile.clan && (
                  <>
                    {" · "}
                    <Link href={`/clas/${profile.clan.tag.toLowerCase()}`} className="font-semibold text-primary">
                      [{profile.clan.tag}]
                    </Link>
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {profile.roles.map((role) => (
              <Badge key={role}>{roleLabel(role)}</Badge>
            ))}
            {profile.games.slice(0, 4).map((id) => (
              <Badge key={id} tone="primary">
                {gameTitle(id)}
              </Badge>
            ))}
          </div>
          <p className="text-sm text-muted">Passaporte local: salvo só neste navegador, sem conta e sem servidor.</p>
        </div>
        <XpBar xp={profile.xp} />
      </section>

      {notice && (
        <p role="status" className="border-l-4 border-primary bg-primary/10 px-4 py-3 text-sm font-medium">
          {notice}
        </p>
      )}

      {/* Números */}
      <section aria-labelledby="numeros" className="flex flex-col gap-4">
        <h2 id="numeros" className="sr-only">
          Seus números
        </h2>
        <dl className="grid grid-cols-2 gap-px border-2 border-line bg-line lg:grid-cols-4">
          <Stat term="Reputação" value={progress.reputation} detail="50 + 2×nível + 1,5×conquistas + parceiros + 0,12×completude" />
          <Stat term="Completo" value={`${progress.completion}%`} detail={missing.length ? `Falta: ${missing.join(", ")}` : "Passaporte completo"} />
          <Stat term="Rating de Arena" value={profile.arena.rating} detail={`${tier.label} · ${profile.arena.wins}V ${profile.arena.losses}D`} />
          <Stat term="Parceiros salvos" value={profile.savedPartners.length} detail={`${profile.stats.squadSearches} buscas de squad`} />
        </dl>
        <Meter value={progress.completion} label={`Passaporte ${progress.completion}% completo`} />
      </section>

      {/* DNA Gamer */}
      <section aria-labelledby="dna" className="flex flex-col gap-4">
        <h2 id="dna" className="display text-5xl">
          DNA Gamer
        </h2>
        {profile.dna && archetype ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
            <div className="flex flex-col gap-3 border-2 border-primary bg-surface p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">Seu arquétipo</p>
              <p className="display text-6xl">{archetype.name}</p>
              <p className="text-lg text-bone">{archetype.tagline}</p>
              <p className="text-text-2">{archetype.description}</p>
              <p className="text-sm text-muted">Funções sugeridas: {archetype.roles.map(roleLabel).join(", ")}</p>
            </div>
            <ul className="flex flex-col gap-3">
              {profile.dna.ranked.map((id) => {
                const attribute = dna.attributes.find((item) => item.id === id);
                const value = profile.dna?.scores[id] ?? 0;
                return (
                  <li key={id}>
                    <p className="flex justify-between text-sm">
                      <span className="font-semibold">{attribute?.label ?? id}</span>
                      <span className="tabular text-text-2">{value}</span>
                    </p>
                    <div className="mt-1 h-3 bg-surface-3" role="meter" aria-label={`${attribute?.label}: ${value} de 100`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
                      <div className={cx("h-full", DNA_COLOR[id] ?? "bg-primary")} style={{ width: `${value}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-muted">{attribute?.description}</p>
                  </li>
                );
              })}
              <li>
                <Button variant="ghost" size="sm" icon="dna" onClick={() => update((current) => ({ ...current, dna: null }))}>
                  Refazer o questionário
                </Button>
              </li>
            </ul>
          </div>
        ) : (
          <div className="border-2 border-line bg-surface p-5">
            <p className="mb-6 max-w-prose text-text-2">
              Dez perguntas sobre como você joga viram seis atributos e um arquétipo. Concluir rende <b className="text-primary">200 XP</b>.
            </p>
            <DnaQuiz
              onDone={(result) => {
                update((current) => setDna(current, result));
                setNotice("DNA revelado! +200 XP.");
              }}
            />
          </div>
        )}
      </section>

      {/* Conquistas */}
      <section aria-labelledby="conquistas" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="conquistas" className="display text-5xl">
            Conquistas
          </h2>
          <p className="text-sm text-muted">
            {progress.unlocked.length} de {progress.unlocked.length + progress.locked.length} · cada uma rende 40 XP
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...progress.unlocked, ...progress.locked].map((achievement) => (
            <AchievementItem key={achievement.id} achievement={achievement} unlocked={progress.unlocked.includes(achievement)} />
          ))}
        </ul>
      </section>

      {/* Biblioteca e parceiros */}
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="biblioteca" className="flex flex-col gap-4">
          <h2 id="biblioteca" className="display text-5xl">
            Biblioteca
          </h2>
          {profile.library.length === 0 ? (
            <EmptyState icon="library" title="Biblioteca vazia" text="Adicione jogos pelo catálogo. Cada jogo novo rende 50 XP." action={<Link href="/jogos" className="font-semibold text-primary underline underline-offset-4">Abrir o catálogo</Link>} />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {profile.library.map((entry) => (
                <li key={entry.slug} className="flex items-center gap-3 border-2 border-line bg-surface p-2">
                  <GameArt name={entry.name} image={entry.image} className="size-16 shrink-0" sizes="64px" />
                  <Link href={`/jogos/${entry.slug}`} className="min-w-0 flex-1 truncate font-semibold hover:text-primary">
                    {entry.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => update((current) => removeFromLibrary(current, entry.slug))}
                    className="inline-flex size-11 shrink-0 items-center justify-center text-muted hover:text-danger"
                    aria-label={`Tirar ${entry.name} da biblioteca`}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="parceiros" className="flex flex-col gap-4">
          <h2 id="parceiros" className="display text-5xl">
            Seu squad
          </h2>
          {profile.savedPartners.length === 0 ? (
            <EmptyState icon="users" title="Nenhum parceiro salvo" text="No Squad Finder, salve quem combina com você." action={<Link href="/squads" className="font-semibold text-primary underline underline-offset-4">Encontrar meu squad</Link>} />
          ) : (
            <SavedPartners profile={profile} />
          )}
        </section>
      </div>

      {/* Editar e dados */}
      <EditAndData profile={profile} onSave={(data) => update((current) => updateProfile(current, data)).ok} onReset={reset} setNotice={setNotice} />
    </div>
  );
}

/** Parceiros salvos, com rating e compatibilidade atualizados pela API. */
function SavedPartners({ profile }: { profile: Profile }) {
  const { status, data, error, retry } = useApi<PlayerSummary[]>(`/api/players?limit=40&${profileQuery(profile)}`);
  if (status === "loading" || status === "idle") return <PlayerCardSkeleton />;
  if (status === "error") return <ErrorState message={error?.message ?? "Não conseguimos carregar seus parceiros."} onRetry={retry} />;
  const saved = (data ?? []).filter((player) => profile.savedPartners.includes(player.handle));
  return (
    <ul className="grid gap-3">
      {saved.map((player) => (
        <li key={player.handle}>
          <PlayerCard player={player} />
        </li>
      ))}
    </ul>
  );
}

function Stat({ term, value, detail }: { term: string; value: string | number; detail: string }) {
  return (
    <div className="bg-surface p-4">
      <dt className="text-xs uppercase tracking-wider text-muted">{term}</dt>
      <dd>
        <span className="display block text-5xl tabular">{value}</span>
        <span className="text-xs text-muted">{detail}</span>
      </dd>
    </div>
  );
}

function AchievementItem({ achievement, unlocked }: { achievement: Achievement; unlocked: boolean }) {
  const rarity = catalog.rarities[achievement.rarity]?.label ?? achievement.rarity;
  return (
    <li className={cx("flex gap-3 border-2 p-3", unlocked ? RARITY_COLOR[achievement.rarity] : "border-line text-faint")}>
      <Icon name={unlocked ? iconFor(achievement.icon) : "lock"} size={26} className="shrink-0" />
      <div>
        <p className={cx("font-bold", unlocked ? "text-bone" : "text-muted")}>{achievement.name}</p>
        <p className="text-sm text-text-2">{unlocked ? achievement.description : achievement.hint}</p>
        <p className="mt-1 text-[0.6875rem] font-semibold uppercase tracking-wider">
          {rarity}
          {unlocked ? " · desbloqueada" : " · bloqueada"}
        </p>
      </div>
    </li>
  );
}

function EditAndData({
  profile,
  onSave,
  onReset,
  setNotice,
}: {
  profile: Profile;
  onSave: (data: Parameters<typeof updateProfile>[1]) => boolean;
  onReset: () => void;
  setNotice: (text: string) => void;
}) {
  const [confirm, setConfirm] = useState(false);

  function exportJson() {
    const blob = new Blob([JSON.stringify({ app: "RIVALY", exportedAt: new Date().toISOString(), profile }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rivaly-${profile.nick.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Passaporte exportado em JSON.");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <section aria-labelledby="editar" className="flex flex-col gap-4">
        <h2 id="editar" className="display text-5xl">
          Editar Passaporte
        </h2>
        <details className="border-2 border-line bg-surface p-5 open:border-line-strong">
          <summary className="min-h-11 cursor-pointer content-center font-semibold">Mostrar o formulário</summary>
          <div className="mt-4">
            <ProfileForm
              submitLabel="Salvar alterações"
              initial={{
                nick: profile.nick,
                mainGame: profile.mainGame,
                games: profile.games,
                roles: profile.roles,
                playstyle: profile.playstyle,
                schedules: profile.schedules,
                rank: profile.rank,
                languages: profile.languages,
                voiceChat: profile.voiceChat,
                bio: profile.bio,
              }}
              onSubmit={onSave}
            />
          </div>
        </details>
      </section>
      <section aria-labelledby="dados" className="flex flex-col gap-4">
        <h2 id="dados" className="display text-5xl">
          Seus dados
        </h2>
        <p className="text-sm text-text-2">Tudo está no armazenamento deste navegador, com a chave rivaly:profile. Nada vai para um servidor.</p>
        <Button variant="secondary" icon="arrow-up" onClick={exportJson}>
          Exportar meu Passaporte (JSON)
        </Button>
        <Button variant="danger" icon="trash" onClick={() => setConfirm(true)}>
          Apagar dados locais
        </Button>
      </section>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Apagar o Passaporte?"
        description="Some daqui: perfil, DNA, XP, conquistas, biblioteca, rating e clã. Não há como desfazer."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              Manter meu Passaporte
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirm(false);
                onReset();
              }}
            >
              Apagar tudo
            </Button>
          </>
        }
      >
        <p className="text-text-2">Se quiser guardar uma cópia, exporte o JSON antes.</p>
      </Modal>
    </div>
  );
}
