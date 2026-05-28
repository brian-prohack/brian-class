const { execSync } = require('child_process');

const poolerUrl = 'postgresql://postgres.vtmfkiuiuzrcmycsacln:T%40mm2r2t1739@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true';
const directUrl = 'postgresql://postgres:T%40mm2r2t1739@db.vtmfkiuiuzrcmycsacln.supabase.co:5432/postgres';

function setEnv(name, value) {
  try {
    execSync(`npx vercel env rm ${name} production --yes`, { stdio: 'ignore' });
  } catch(e) {}
  
  try {
    const result = execSync(`npx vercel env add ${name} production`, { 
      input: value,
      encoding: 'utf8'
    });
    console.log(`✅ ${name} set successfully`);
    console.log(result);
  } catch(e) {
    console.error(`❌ Failed to set ${name}:`, e.message);
    if (e.stdout) console.log('stdout:', e.stdout);
    if (e.stderr) console.log('stderr:', e.stderr);
  }
}

console.log('Setting DATABASE_URL to pooler...');
setEnv('DATABASE_URL', poolerUrl);

console.log('\nSetting DIRECT_URL to direct...');
setEnv('DIRECT_URL', directUrl);

console.log('\nDone!');
