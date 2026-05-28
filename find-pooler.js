const { PrismaClient } = require('@prisma/client');

const regions = [
  'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1', 'ap-northeast-2', 'ap-south-1',
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'eu-west-1', 'eu-west-2', 'eu-central-1', 'eu-south-1',
  'sa-east-1', 'ca-central-1'
];

async function checkRegion(region) {
  const url = `postgresql://postgres.vtmfkiuiuzrcmycsacln:T%40mm2r2t1739@aws-0-${region}.pooler.supabase.com:6543/postgres?pgbouncer=true`;
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  
  try {
    await prisma.$connect();
    const users = await prisma.user.findMany({ select: { username: true } });
    console.log(`\n✅ SUCCESS IN REGION: ${region}`);
    console.log(`URL: ${url}`);
    await prisma.$disconnect();
    return url;
  } catch (err) {
    process.stdout.write(`[${region}: ${err.message.includes('not found') ? 'Not Found' : 'Error'}] `);
    await prisma.$disconnect();
    return null;
  }
}

async function main() {
  console.log("Searching for correct Supabase pooler region...");
  for (const region of regions) {
    const found = await checkRegion(region);
    if (found) {
      process.exit(0);
    }
  }
  console.log("\n❌ Could not find correct region.");
  process.exit(1);
}

main();
