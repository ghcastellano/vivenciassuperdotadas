import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { query, isDatabaseConfigured } from "@/lib/db";
import { sendVivenciasEmail } from "@/lib/email";
import { escapeHtml, sanitizeHttpUrl } from "@/lib/security";
import { COMMUNITY_PAGE_SIZE, fetchCommunityFeed, fetchInteractionCounts } from "@/lib/community-feed";

export async function GET(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ submissions: [], hasMore: false, counts: {} });
  }
  try {
    const { searchParams } = new URL(req.url);
    const feed = await fetchCommunityFeed({
      offset: Number(searchParams.get("offset") || 0),
      limit: Number(searchParams.get("limit") || COMMUNITY_PAGE_SIZE),
      kind: searchParams.get("kind"),
    });
    const counts = await fetchInteractionCounts(feed.submissions.map((sub) => sub.id));
    return NextResponse.json({ ...feed, counts });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ submissions: [], hasMore: false, counts: {} });
  }
}

export async function POST(req: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Banco de dados ainda não configurado." }, { status: 503 });
    }

    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Entre com sua conta (Google ou e-mail) para enviar contribuições à comunidade." },
        { status: 401 }
      );
    }

    const userEmail = session.user.email.toLowerCase();
    const userRole = (session.user as { role?: string }).role;
    if (userRole !== "admin") {
      const mRows = await query<{ membership_status: string }>(
        "SELECT membership_status FROM memberships WHERE LOWER(email) = $1 ORDER BY created_at DESC LIMIT 1",
        [userEmail]
      );
      const liveStatus = mRows[0]?.membership_status || "none";
      if (liveStatus !== "active") {
        return NextResponse.json(
          {
            error:
              liveStatus === "pending"
                ? "Sua solicitação de associação está em análise pela diretoria. Assim que for aprovada, você poderá publicar na comunidade."
                : "Apenas associados ativos podem publicar na comunidade. Conclua o processo formal de associação em /associe-se.",
          },
          { status: 403 }
        );
      }
    }

    const body = await req.json();
    const rawKind = String(body.kind || "relato").trim();
    const kind = rawKind === "arte" || rawKind === "link" ? rawKind : "relato";
    const title = String(body.title || "").trim().slice(0, 160);
    const content = String(body.content || "").trim().slice(0, 4000);
    const externalUrl = sanitizeHttpUrl(body.externalUrl);
    const imageUrl = sanitizeHttpUrl(body.imageUrl, true);
    const credits = String(body.credits || "").trim().slice(0, 160);

    if (!title || !content) {
      return NextResponse.json({ error: "Título e descrição/texto são obrigatórios." }, { status: 400 });
    }
    const userRows = await query<{
      id: string;
      name: string;
      avatar_config: unknown;
      neurodivergences: string[];
    }>("SELECT id, name, avatar_config, neurodivergences FROM users WHERE LOWER(email) = $1 LIMIT 1", [
      userEmail,
    ]);
    const dbUser = userRows[0];

    const id = crypto.randomUUID();
    await query(
      `INSERT INTO community_submissions
       (id, user_id, author_name, author_avatar, author_neurodivergences, kind, title, content, external_url, image_url, credits, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending')`,
      [
        id,
        dbUser?.id || null,
        dbUser?.name || session.user.name || "Membro Vivências",
        dbUser?.avatar_config ? JSON.stringify(dbUser.avatar_config) : null,
        dbUser?.neurodivergences || ["ahsd"],
        kind,
        title,
        content,
        externalUrl,
        imageUrl,
        credits,
      ]
    );

    await sendVivenciasEmail({
      to: userEmail,
      subject: "Contribuição recebida — Vivências Superdotadas",
      heading: "Recebemos sua criação!",
      intro: `Olá, ${session.user.name || "membro"}. Sua submissão "${title}" foi recebida e entrou na fila de moderação.`,
      bodyHtml: `<p>Assim que os administradores revisarem o conteúdo e os créditos, ela será publicada na área da Comunidade com seu Avatar Único.</p>`,
    });

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Erro ao enviar contribuição." }, { status: 500 });
  }
}
