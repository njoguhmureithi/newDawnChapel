import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';
import {
  devotions,
  sermons,
  publications,
  upcomingEvents,
  pastEvents,
  books,
} from '../src/components/chapel/data/sample-data';

async function main() {
  await prisma.rsvp.deleteMany();
  await prisma.event.deleteMany();
  await prisma.devotion.deleteMany();
  await prisma.sermon.deleteMany();
  await prisma.publication.deleteMany();
  await prisma.book.deleteMany();
  await prisma.bookPurchase.deleteMany();
  await prisma.leader.deleteMany();
  await prisma.subscriber.deleteMany();
  await prisma.youtubeConfig.deleteMany();

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      const hash = await bcrypt.hash(password, 10);
      await prisma.user.create({
        data: { email, password: hash, role: 'admin', name: 'Administrator' },
      });
      console.log(`Created admin user: ${email}`);
    }
  }

  for (const d of devotions) {
    await prisma.devotion.create({
      data: {
        title: d.title,
        scripture: d.scripture,
        content: d.content,
        date: new Date(d.date),
        published: true,
      },
    });
  }
  console.log(`Seeded ${devotions.length} devotions`);

  for (const s of sermons) {
    await prisma.sermon.create({
      data: {
        title: s.title,
        speaker: s.speaker,
        date: new Date(s.date),
        duration: s.duration,
        thumbnailUrl: s.thumbnailUrl,
        youtubeId: s.youtubeId,
        description: s.description,
        published: true,
      },
    });
  }
  console.log(`Seeded ${sermons.length} sermons`);

  for (const p of publications) {
    await prisma.publication.create({
      data: {
        title: p.title,
        type: p.type,
        publishDate: new Date(p.publishDate),
        description: p.description,
        excerpt: p.excerpt,
        author: p.author,
        pages: p.pages,
        fileFormat: p.fileFormat,
        fileSize: p.fileSize,
        fileUrl: p.fileUrl || undefined,
        coverUrl: p.coverUrl || undefined,
        published: true,
      },
    });
  }
  console.log(`Seeded ${publications.length} publications`);

  const allEvents = [...upcomingEvents, ...pastEvents];
  let rsvpCounter = 0;
  for (const e of allEvents) {
    await prisma.event.create({
      data: {
        title: e.title,
        description: e.description,
        date: new Date(e.date),
        time: e.time,
        location: e.location,
        capacity: e.capacity,
        flierUrl: e.flierUrl,
        published: true,
        rsvps: {
          create: e.rsvps.map((r) => {
            rsvpCounter += 1;
            return {
              name: `Guest ${rsvpCounter}`,
              email: `guest${rsvpCounter}@newdawnchapel.local`,
              phone: '0000000000',
              guests: r.guests,
            };
          }),
        },
      },
    });
  }
  console.log(`Seeded ${allEvents.length} events (${rsvpCounter} rsvps)`);

  for (const b of books) {
    await prisma.book.create({
      data: {
        title: b.title,
        author: b.author,
        description: b.description,
        excerpt: b.excerpt,
        coverUrl: b.coverUrl,
        status: b.status,
        publishDate: new Date(b.publishDate),
        pages: b.pages,
        isbn: b.isbn,
        price: b.price,
        buyUrl: b.buyUrl,
        genre: b.genre,
      },
    });
  }
  console.log(`Seeded ${books.length} books`);

  console.log('Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
