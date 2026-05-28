const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');

const projectRef = 'vtmfkiuiuzrcmycsacln';
const password = 'T%40mm2r2t1739';

const urlsToTry = [
  // Old format pooler
  `postgresql://postgres:${password}@${projectRef}.pooler.supabase.com:6543/postgres`,
  `postgresql://postgres:${password}@${projectRef}.pooler.supabase.com:5432/postgres`,
  // Supavisor new format - all AWS regions
  ...['ap-southeast-1','ap-southeast-2','ap-northeast-1','ap-south-1','us-east-1','us-west-1','eu-west-1','eu-central-1'].map(r =>
    `postgresql://postgres.${projectRef}:${password}@aws-0-${r}.pooler.supabase.com:6543/postgres?pgbouncer=true`
  ),
  // Without pgbouncer param
  ...['ap-southeast-1','ap-southeast-2','us-east-1','eu-west-1'].map(r =>
    `postgresql://postgres.${projectRef}:${password}@aws-0-${r}.pooler.supabase.com:5432/postgres`
  ),
];

async function testUrl(url) {
  const client = new PrismaClient({
    datasources: { db: { url } },
    log: []
  });
  try {
    const res = await Promise.race([
      client.user.count(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 5000))
    ]);
    console.log(`\n✅ SUCCESS: ${url}`);
    console.log(`   Users: ${res}`);
    await client.$disconnect();
    return url;
  } catch (e) {
    const msg = e.message.split('\n').find(l => l.trim()) || e.message;
    process.stdout.write(`[FAIL: ${msg.substring(0, 50)}] `);
    try { await client.$disconnect(); } catch(_) {}
    return null;
  }
}

async function main() {
  console.log(`Testing ${urlsToTry.length} URL formats...\n`);
  
  for (const url of urlsToTry) {
    const working = await testUrl(url);
    if (working) {
      console.log('\n\n🎯 Setting working URL on Vercel...');
      try { execSync('npx vercel env rm DATABASE_URL production --yes', { stdio: 'pipe' }); } catch(_) {}
      try {
        execSync('npx vercel env add DATABASE_URL production', { input: working, encoding: 'utf8' });
        console.log('✅ DATABASE_URL updated on Vercel!');
      } catch(e) {
        console.log('Manual URL to set:', working);
      }
      process.exit(0);
    }
  }
  
  console.log('\n\n❌ No working pooler URL found.');
  console.log('Need to enable Connection Pooler in Supabase Dashboard manually.');
  process.exit(1);
}

main();
