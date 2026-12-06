import { query } from "@/lib/db";

export const COMMUNITY_PAGE_SIZE = 12;
const KINDS = new Set(["relato", "arte", "link"]);

export interface CommunityFeedRow {
  id: string;
  author_name: string;
  author_avatar: Record<string, unknown> | null;
  author_neurodivergences: string[];
  kind: string;
  title: string;
  content: string;
  external_url: string;
  image_url: string;
  credits: string;
  created_at: string;
}

/**
 * Página do feed da comunidade (mais recentes primeiro).
 * Busca um registro a mais que o pedido só para saber se existe próxima página, sem um COUNT separado.
 */
export async function fetchCommunityFeed({
  offset = 0,
  limit = COMMUNITY_PAGE_SIZE,
  kind,
}: {
  offset?: number;
  limit?: number;
  kind?: string | null;
}): Promise<{ submissions: CommunityFeedRow[]; hasMore: boolean }> {
  const safeLimit = Math.min(Math.max(Math.trunc(limit) || COMMUNITY_PAGE_SIZE, 1), 48);
  const safeOffset = Math.max(Math.trunc(offset) || 0, 0);
  const kindFilter = kind && KINDS.has(kind) ? kind : null;

  const rows = await query<CommunityFeedRow>(
    `SELECT id, author_name, author_avatar, author_neurodivergences, kind, title, content,
            external_url, image_url, credits, created_at
     FROM (
       SELECT DISTINCT ON (cs.id)
         cs.id, cs.author_name,
         COALESCE(u.avatar_config, cs.author_avatar) AS author_avatar,
         COALESCE(NULLIF(u.neurodivergences, '{}'), cs.author_neurodivergences) AS author_neurodivergences,
         cs.kind, cs.title, cs.content, cs.external_url, cs.image_url, cs.credits,
         cs.created_at::text AS created_at, cs.created_at AS sort_ts
       FROM community_submissions cs
       LEFT JOIN users u ON u.id = cs.user_id OR (cs.user_id IS NULL AND LOWER(u.name) = LOWER(cs.author_name))
       WHERE cs.status = 'approved' AND ($1::text IS NULL OR cs.kind = $1)
       ORDER BY cs.id, cs.created_at DESC
     ) sub
     ORDER BY sort_ts DESC, id
     LIMIT $2 OFFSET $3`,
    [kindFilter, safeLimit + 1, safeOffset]
  );

  return { submissions: rows.slice(0, safeLimit), hasMore: rows.length > safeLimit };
}

/** Contagem de curtidas e comentários só das publicações pedidas. */
export async function fetchInteractionCounts(
  submissionIds: string[]
): Promise<Record<string, { likes: number; comments: number }>> {
  const counts: Record<string, { likes: number; comments: number }> = {};
  if (submissionIds.length === 0) return counts;
  const [likes, comments] = await Promise.all([
    query<{ submission_id: string; count: number }>(
      "SELECT submission_id, COUNT(*)::int AS count FROM community_likes WHERE submission_id = ANY($1) GROUP BY submission_id",
      [submissionIds]
    ),
    query<{ submission_id: string; count: number }>(
      "SELECT submission_id, COUNT(*)::int AS count FROM community_comments WHERE submission_id = ANY($1) GROUP BY submission_id",
      [submissionIds]
    ),
  ]);
  for (const id of submissionIds) counts[id] = { likes: 0, comments: 0 };
  for (const r of likes) counts[r.submission_id].likes = r.count;
  for (const r of comments) counts[r.submission_id].comments = r.count;
  return counts;
}
