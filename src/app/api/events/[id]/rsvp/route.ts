import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rsvpSchema } from '@/lib/validations';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = rsvpSchema.parse(await req.json());
  const rsvp = await prisma.rsvp.create({
    data: {
      eventId: id,
      name: body.name,
      email: body.email,
      phone: body.phone,
      guests: body.guests,
    },
  });
  return Response.json(rsvp, { status: 201 });
}
