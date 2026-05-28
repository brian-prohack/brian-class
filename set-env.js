const { execSync } = require('child_process');

const envs = {
  DATABASE_URL: "postgresql://postgres:T%40mm2r2t1739@db.vtmfkiuiuzrcmycsacln.supabase.co:5432/postgres",
  DIRECT_URL: "postgresql://postgres:T%40mm2r2t1739@db.vtmfkiuiuzrcmycsacln.supabase.co:5432/postgres",
  NEXT_PUBLIC_SUPABASE_URL: "https://vtmfkiuiuzrcmycsacln.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_pVZoOiGn2CbyixcxnXWUlw_G00DswrW",
  NEXTAUTH_URL: "https://brian-school-system-2026.vercel.app",
  NEXTAUTH_SECRET: "my-super-secret-key-1234567890"
};

for (const [key, value] of Object.entries(envs)) {
  console.log(`Setting ${key}...`);
  try {
    // Vercel CLI allows piping value to 'vercel env add <name> <env>'
    execSync(`npx vercel env rm ${key} production --yes`, { stdio: 'ignore' });
  } catch (e) {}
  
  try {
    execSync(`npx vercel env add ${key} production`, { input: value });
    console.log(`Successfully set ${key}`);
  } catch (e) {
    console.error(`Failed to set ${key}:`, e.message);
  }
}
