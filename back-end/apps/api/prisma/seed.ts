import { PrismaClient } from '@prisma/client';

/**
 * Prisma seed script.
 *
 * Used for local development/demo data. It's intentionally idempotent:
 * deletes existing rows then inserts a small dataset.
 *
 * Run via `npm run db:seed --workspace=apps/api`.
 */
const prisma = new PrismaClient();

async function main() {
  const locations = ['Amsterdam', 'Berlin', 'London', 'Paris'];
  const statuses = [
    'applied',
    'screening',
    'interview',
    'offer',
    'hired',
    'rejected',
  ] as const;

  const candidates = [...Array(10)].map((_, i) => ({
    name: `Candidate ${i + 1}`,
    email: `candidate${i + 1}@example.com`,
    location: locations[i % locations.length],
  }));

  // Idempotent seed for local dev.
  await prisma.application.deleteMany();
  await prisma.candidate.deleteMany();

  for (const [i, c] of candidates.entries()) {
    const appCount = 2 + (i % 3);

    await prisma.candidate.create({
      data: {
        ...c,
        applications: {
          create: [...Array(appCount)].map((__, j) => ({
            job_title: `Job Title ${j + 1}`,
            company: `Company ${(i + j) % 5 + 1}`,
            status: statuses[(i + j) % statuses.length],
            applied_at: new Date(Date.now() - (i * 7 + j) * 24 * 60 * 60 * 1000),
            salary_expectation: 50000 + (i + j) * 2500,
            source: ['LinkedIn', 'Referral', 'Company Website'][j % 3],
            notes: `Seeded application ${j + 1} for ${c.name}`,
          })),
        },
      },
    });
  }
}

main()
  .catch(async (err) => {
    await prisma.$disconnect();
    throw err;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
