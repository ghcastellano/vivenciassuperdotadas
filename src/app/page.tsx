import { isDatabaseConfigured, query } from "@/lib/db";
import { HomeClient, type HomeMemberAvatar } from "./HomeClient";

export const revalidate = 300;

export default async function HomePage() {
  let memberAvatars: HomeMemberAvatar[] = [];
  let activeMembersCount = 0;

  if (isDatabaseConfigured()) {
    try {
      const [rows, countRows] = await Promise.all([
        query<HomeMemberAvatar>(
          `SELECT id, avatar_config, neurodivergences
           FROM memberships
           WHERE show_in_directory = TRUE AND membership_status = 'active'
           ORDER BY created_at DESC
           LIMIT 24`
        ),
        query<{ count: number }>(
          `SELECT COUNT(*)::int AS count FROM memberships WHERE membership_status = 'active'`
        ),
      ]);
      // Fotos vêm em base64 (dezenas de KB cada): na home entram só avatares desenhados, que são leves.
      memberAvatars = rows.filter((m) => m.avatar_config?.mode !== "photo").slice(0, 6);
      activeMembersCount = Number(countRows[0]?.count || 0);
    } catch {
      // A home nunca deve cair por causa do banco: segue sem a faixa de comunidade.
    }
  }

  return <HomeClient memberAvatars={memberAvatars} activeMembersCount={activeMembersCount} />;
}
