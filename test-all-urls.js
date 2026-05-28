const { execSync } = require('child_process');

const projectRef = 'vtmfkiuiuzrcmycsacln';
const password = 'T%40mm2r2t1739';

// All possible pooler URL formats
const urlsToTry = [
  // Format 1: postgres.{ref} (newer Supabase)
  `postgresql://postgres.${projectRef}:${password}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`,
  // Format 2: {ref} as username
  `postgresql://${projectRef}:${password}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`,
  // Format 3: postgres as username with ref in host
  `postgresql://postgres:${password}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`,
  // Format 4: Session pooler port 5432
  `postgresql://postgres.${projectRef}:${password}@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`,
  // Format 5: using supavisor
  `postgresql://postgres.${projectRef}:${password}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require`,
];

async function testUrl(url) {
  const { PrismaClient } = require('@prisma/client');
  const client = new PrismaClient({ datasources: { db: { url } } });
  try {
    await client.$connect();
    const count = await client.user.count();
    console.log(`✅ SUCCESS: ${url.substring(0, 60)}...`);
    console.log(`   User count: ${count}`);
    await client.$disconnect();
    return true;
  } catch (e) {
    console.log(`❌ FAIL: ${url.substring(0, 60)}...`);
    console.log(`   Error: ${e.message.split('\n')[0]}`);
    await client.$disconnect();
    return false;
  }
}

async function main() {
  for (const url of urlsToTry) {
    const success = await testUrl(url);
    if (success) {
      console.log('\n🎯 Working URL found! Setting on Vercel...');
      try {
        execSync('npx vercel env rm DATABASE_URL production --yes', { stdio: 'ignore' });
      } catch(e) {}
      try {
        execSync('npx vercel env add DATABASE_URL production', { input: url, encoding: 'utf8' });
        console.log('✅ DATABASE_URL updated on Vercel!');
      } catch(e) {
        console.log('URL value:', url);
      }
      break;
    }
  }
}

main();
