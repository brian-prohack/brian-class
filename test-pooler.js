const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://postgres.vtmfkiuiuzrcmycsacln:T%40mm2r2t1739@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
    }
  }
});

async function main() {
  try {
    const users = await prisma.user.findMany({ select: { username: true } });
    console.log("Pooler Connection Success! Users:", users);
  } catch (err) {
    console.error("Pooler Error:", err.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
