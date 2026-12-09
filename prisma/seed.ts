/**
 * Optional database seed for New Dawn Chapel.
 *
 * Run explicitly with `npm run db:seed` (never runs automatically in
 * production). It is idempotent — every write is an upsert, there are no
 * delete calls — so it is safe to run against an existing database.
 *
 * What it creates:
 *   1. The first admin user, from ADMIN_EMAIL / ADMIN_PASSWORD env vars.
 *      There are no default credentials: if the env vars are missing the
 *      seed fails loudly instead of shipping a known password.
 *   2. The single-row YoutubeConfig settings record (channel values are
 *      placeholders the admin can update from the dashboard).
 *   3. The two founding pastors shown in the leadership section, so the
 *      public site renders leadership content from the database.
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the first admin user. ' +
        'There are no default credentials by design.',
    );
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    // Only upgrade the hash when the account is still unusable, so running
    // the seed twice never silently resets a password someone changed.
    if (!existing.passwordHash) {
      await prisma.user.update({ where: { id: existing.id }, data: { passwordHash } });
      console.log(`Updated password hash for existing admin ${email}`);
    } else {
      console.log(`Admin ${email} already exists — skipped`);
    }
    return;
  }

  await prisma.user.create({
    data: { email, name: process.env.ADMIN_NAME?.trim() || 'Admin', passwordHash },
  });
  console.log(`Created admin user ${email}`);
}

async function seedYoutubeConfig() {
  const count = await prisma.youtubeConfig.count();
  if (count > 0) {
    console.log('YoutubeConfig already present — skipped');
    return;
  }
  await prisma.youtubeConfig.create({
    data: {
      channelId: 'UCtzDgRiQ1aMzxAfJL9k3Xgw',
      channelUrl: 'https://www.youtube.com/@newdawnchapel',
      channelHandle: '@newdawnchapel',
    },
  });
  console.log('Created default YoutubeConfig row');
}

async function seedLeaders() {
  const count = await prisma.leader.count();
  if (count > 0) {
    console.log('Leaders already present — skipped');
    return;
  }
  await prisma.leader.createMany({
    data: [
      {
        name: 'Daniel Mararo Kimani',
        department: 'Senior Pastor',
        description:
          'Pastor Daniel Mararo Kimani is the founding and senior pastor of New Dawn Chapel. With a deep passion for the Word of God and a heart for shepherding, he leads the congregation with wisdom, integrity and unwavering faith. His prophetic teaching ministry has impacted many lives, drawing people closer to Christ and empowering them to walk in their God-given purpose.',
        initials: 'DM',
        monogram: 'D',
        order: 1,
      },
      {
        name: 'Mary Waithera Mararo',
        department: 'Senior Pastor',
        description:
          'Pastor Mary Waithera Mararo co-leads New Dawn Chapel alongside her husband with grace, compassion and a powerful anointing. She is deeply devoted to prayer, mentorship and nurturing the spiritual growth of the church family. Her ministry of encouragement and intercession has been a cornerstone in building a warm, loving and Spirit-filled community at New Dawn Chapel.',
        initials: 'MW',
        monogram: 'M',
        order: 2,
      },
    ],
  });
  console.log('Created leadership seed records');
}

async function main() {
  await seedAdmin();
  await seedYoutubeConfig();
  await seedLeaders();
}

main()
  .then(() => {
    console.log('Seed complete.');
  })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
