import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { youtubeConfigSchema } from '@/lib/validations';

export async function GET() {
  const config = await prisma.youtubeConfig.findFirst();
  return Response.json(config);
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const body = youtubeConfigSchema.parse(await req.json());
  const existing = await prisma.youtubeConfig.findFirst();
  let config;
  if (existing) {
    config = await prisma.youtubeConfig.update({
      where: { id: existing.id },
      data: {
        channelId: body.channelId,
        channelUrl: body.channelUrl,
        liveStreamId: body.liveStreamId,
      },
    });
  } else {
    config = await prisma.youtubeConfig.create({
      data: {
        channelId: body.channelId,
        channelUrl: body.channelUrl,
        liveStreamId: body.liveStreamId,
      },
    });
  }
  return Response.json(config);
}
