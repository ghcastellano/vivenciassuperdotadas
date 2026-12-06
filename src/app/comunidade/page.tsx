import type { Metadata } from "next";
import { isDatabaseConfigured, query } from "@/lib/db";
import { ComunidadeClient, type CommunitySubmissionItem, type MemberAvatarCard } from "./ComunidadeClient";
import { fetchCommunityFeed, fetchInteractionCounts } from "@/lib/community-feed";

export const metadata: Metadata = {
  title: "Comunidade",
  description: "Relatos em primeira pessoa, artes, criações e links de conhecimento de pessoas com AH/SD e dupla excepcionalidade.",
  alternates: { canonical: "/comunidade" },
};

export const revalidate = 60;

export default async function ComunidadePage() {
  let submissions: CommunitySubmissionItem[] = [];
  let hasMore = false;
  let members: MemberAvatarCard[] = [];
  let activeMembersCount = 0;
  let initialCounts: Record<string, { likes: number; comments: number }> = {};

  if (isDatabaseConfigured()) {
    try {
      const [feed, memRows, countRows] = await Promise.all([
        fetchCommunityFeed({ offset: 0 }),
        query<MemberAvatarCard>(
          `SELECT id, avatar_config, neurodivergences
           FROM memberships
           WHERE show_in_directory = TRUE AND membership_status = 'active'
           ORDER BY created_at DESC
           LIMIT 60`
        ),
        query<{ count: number }>(
          `SELECT COUNT(*)::int AS count
           FROM memberships
           WHERE membership_status = 'active'`
        ),
      ]);
      submissions = feed.submissions as unknown as CommunitySubmissionItem[];
      hasMore = feed.hasMore;
      members = memRows;
      activeMembersCount = Number(countRows[0]?.count || 0);
      // Curtidas e comentários completos são carregados pelo modal, sob demanda; aqui vão só as contagens.
      initialCounts = await fetchInteractionCounts(submissions.map((sub) => sub.id));
    } catch {
      submissions = [];
      members = [];
      activeMembersCount = 0;
    }
  }

  return (
    <ComunidadeClient
      initialSubmissions={submissions}
      initialHasMore={hasMore}
      initialCounts={initialCounts}
      initialMembers={members}
      activeMembersCount={activeMembersCount}
    />
  );
}
