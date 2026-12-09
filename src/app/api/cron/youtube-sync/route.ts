import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sanitizeText } from '@/lib/sanitize';

/**
 * POST /api/cron/youtube-sync — pull the channel's latest uploads into the
 * Sermon table. Triggered by an external scheduler (cron / GitHub Action /
 * uptime pinger) and protected by the CRON_SECRET shared secret:
 *
 *   Authorization: Bearer <CRON_SECRET>
 *
 * Behavior: upserts by youtubeId (no duplicates), marks synced sermons
 * published, never deletes anything, and is safe to run concurrently.
 */
function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get('authorization') ?? '';
  return header === `Bearer ${secret}`;
}

interface YtSearchItem {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
    resourceId?: { videoId?: string };
    thumbnails?: Record<string, { url?: string }>;
  };
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'YOUTUBE_API_KEY is not configured' },
      { status: 503 },
    );
  }

  const config = await prisma.youtubeConfig.findFirst();
  if (!config?.channelId) {
    return NextResponse.json(
      { error: 'No YoutubeConfig row with a channelId. Configure it in the admin dashboard.' },
      { status: 400 },
    );
  }

  // Resolve the channel's uploads playlist, then list its latest videos.
  const channelRes = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${config.channelId}&key=${apiKey}`,
    { cache: 'no-store' },
  );
  if (!channelRes.ok) {
    return NextResponse.json({ error: `YouTube API error (${channelRes.status})` }, { status: 502 });
  }
  const channelData = (await channelRes.json()) as {
    items?: {
      contentDetails?: { relatedPlaylists?: { uploads?: string } };
    }[];
  };
  const uploadsPlaylist =
    channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylist) {
    return NextResponse.json({ error: 'Channel not found or has no uploads playlist' }, { status: 404 });
  }

  const playlistRes = await fetch(
    `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsPlaylist}&maxResults=25&key=${apiKey}`,
    { cache: 'no-store' },
  );
  if (!playlistRes.ok) {
    return NextResponse.json({ error: `YouTube API error (${playlistRes.status})` }, { status: 502 });
  }
  const playlistData = (await playlistRes.json()) as { items?: YtSearchItem[] };

  let created = 0;
  let updated = 0;
  const errors: string[] = [];

  for (const item of playlistData.items ?? []) {
    const youtubeId = item.id?.videoId ?? item.snippet?.resourceId?.videoId;
    const title = item.snippet?.title;
    if (!youtubeId || !title || youtubeId === 'private' || youtubeId === 'deleted') continue;

    const description = sanitizeText(item.snippet?.description ?? '').slice(0, 4000) || title;
    const publishedAt = item.snippet?.publishedAt;
    const thumbnailUrl =
      item.snippet?.thumbnails?.maxres?.url ??
      item.snippet?.thumbnails?.high?.url ??
      (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : null);

    try {
      const existing = await prisma.sermon.findUnique({ where: { youtubeId } });
      if (existing) {
        await prisma.sermon.update({
          where: { youtubeId },
          data: {
            ...(thumbnailUrl ? { thumbnailUrl } : {}),
          },
        });
        updated += 1;
      } else {
        await prisma.sermon.create({
          data: {
            title: sanitizeText(title).slice(0, 200) || 'Untitled sermon',
            speaker: 'New Dawn Chapel',
            date: publishedAt ? new Date(publishedAt) : new Date(),
            youtubeId,
            thumbnailUrl,
            description,
            published: true,
          },
        });
        created += 1;
      }
    } catch (err) {
      errors.push(`${youtubeId}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return NextResponse.json({ ok: true, created, updated, errors: errors.slice(0, 10) });
}
