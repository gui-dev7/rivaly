import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClanDetailView } from "@/components/sections/ClanDetailView";
import { Tag } from "@/lib/validation/schemas";
import { clanByTag } from "@/server/data-source";

function find(tag: string) {
  const parsed = Tag.safeParse(tag);
  return parsed.success ? clanByTag(parsed.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/clas/[tag]">): Promise<Metadata> {
  const clan = find((await params).tag);
  return clan ? { title: `[${clan.tag}] ${clan.name}`, description: `${clan.name}: elenco, requisitos e candidatura.` } : { title: "Clã não encontrado" };
}

export default async function ClanPage({ params }: PageProps<"/clas/[tag]">) {
  const clan = find((await params).tag);
  if (!clan) notFound();
  return <ClanDetailView tag={clan.tag.toLowerCase()} />;
}
