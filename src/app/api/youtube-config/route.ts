import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, requireAdmin } from '@/lib/api';
import { youtubeConfigInputSchema } from '@/lib/validation';
import { sanitizeUrl } from '@/lib/sanitize';

/**
 * GET — public: the Watch Online section reads the channel config.
 * PUT — admin: update the single settings row (created by seed if absent).
 */
export async function GET() {
  const config = await prisma.youtubeConfig.findFirst();
  return NextResponse.json(config);
}

export async function PUT(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const parsed = await parseBody(request, youtubeConfigInputSchema);
  if (!parsed.ok) return parsed.response;

  const data = {
    channelId: parsed.data.channelId,
    channelUrl: sanitizeUrl(parsed.data.channelUrl ?? undefined),
    channelHandle: parsed.data.channelHandle ?? null,
    liveVideoId: parsed.data.liveVideoId ?? null,
  };

  const existing = await prisma.youtubeConfig.findFirst();
  const config = existing
    ? await prisma.youtubeConfig.update({ where: { id: existing.id }, data })
    : await prisma.youtubeConfig.create({ data });

  return NextResponse.json(config);
}
