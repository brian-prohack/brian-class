const { execSync } = require('child_process');
const dns = require('dns').promises;

async function main() {
  // Resolve the Supabase DB hostname to get IPv4
  const hostname = 'db.vtmfkiuiuzrcmycsacln.supabase.co';
  
  try {
    // Try to resolve IPv4 specifically
    const addresses = await dns.resolve4(hostname);
    console.log('IPv4 addresses:', addresses);
    
    const ip = addresses[0];
    const password = 'T%40mm2r2t1739';
    
    // Build URL with IP directly (bypassing IPv6)
    const directIpUrl = `postgresql://postgres:${password}@${ip}:5432/postgres?sslmode=require`;
    console.log('\nTesting direct IP URL:', directIpUrl.substring(0, 60) + '...');
    
    const { PrismaClient } = require('@prisma/client');
    const client = new PrismaClient({ datasources: { db: { url: directIpUrl } } });
    
    try {
      await client.$connect();
      const count = await client.user.count();
      console.log('✅ SUCCESS! User count:', count);
      await client.$disconnect();
      
      // Set this URL on Vercel
      console.log('\nSetting on Vercel...');
      try { execSync('npx vercel env rm DATABASE_URL production --yes', { stdio: 'ignore' }); } catch(e) {}
      execSync('npx vercel env add DATABASE_URL production', { input: directIpUrl, encoding: 'utf8' });
      console.log('✅ DATABASE_URL updated!');
      
    } catch(e) {
      console.log('❌ Direct IP failed:', e.message.split('\n')[0]);
      await client.$disconnect();
    }
    
  } catch(e) {
    console.log('DNS resolve4 failed:', e.message);
    
    // Try resolve6
    try {
      const v6addrs = await dns.resolve6(hostname);
      console.log('IPv6 addresses:', v6addrs);
    } catch(e2) {
      console.log('DNS resolve6 also failed:', e2.message);
    }
    
    // Try resolveAny
    try {
      const any = await dns.resolveAny(hostname);
      console.log('All DNS records:', JSON.stringify(any, null, 2));
    } catch(e3) {
      console.log('resolveAny failed:', e3.message);
    }
  }
}

main();
