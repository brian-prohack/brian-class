const { execSync } = require('child_process');

// Supabase project ref
const projectRef = 'vtmfkiuiuzrcmycsacln';
const password = 'T@mm2r2t1739'; // decoded from T%40mm2r2t1739

// Supabase pooler formats to try
// Transaction mode: port 6543
// Session mode: port 5432 via pooler

const poolerUrls = [
  // Transaction pooler (recommended for serverless)
  `postgresql://postgres.${projectRef}:${encodeURIComponent(password)}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1`,
  `postgresql://postgres.${projectRef}:${encodeURIComponent(password)}@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`,
  // Older format
  `postgresql://postgres:${encodeURIComponent(password)}@db.${projectRef}.supabase.co:6543/postgres`,
];

console.log("Testing connection strings...");
console.log("Password encoded:", encodeURIComponent(password));
console.log("\nConnection strings to try:");
poolerUrls.forEach((url, i) => {
  console.log(`\n[${i+1}] ${url}`);
});

// The correct Supabase pooler format for newer projects
// Uses: postgres.{projectRef} as username
const correctPoolerUrl = `postgresql://postgres.${projectRef}:${encodeURIComponent(password)}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`;
const correctDirectUrl = `postgresql://postgres:${encodeURIComponent(password)}@db.${projectRef}.supabase.co:5432/postgres`;

console.log("\n\nSetting DATABASE_URL to pooler...");

try {
  execSync(`echo ${correctPoolerUrl} | npx vercel env rm DATABASE_URL production --yes 2>&1`, { cwd: __dirname });
} catch(e) {}

try {
  execSync(`echo ${correctPoolerUrl} | npx vercel env add DATABASE_URL production`, { cwd: __dirname, input: correctPoolerUrl });
  console.log("DATABASE_URL set successfully!");
} catch(e) {
  console.error("Failed:", e.message);
}

console.log("\nSetting DIRECT_URL to direct connection...");
try {
  execSync(`echo ${correctDirectUrl} | npx vercel env rm DIRECT_URL production --yes 2>&1`, { cwd: __dirname });
} catch(e) {}

try {
  execSync(`echo ${correctDirectUrl} | npx vercel env add DIRECT_URL production`, { cwd: __dirname, input: correctDirectUrl });
  console.log("DIRECT_URL set successfully!");
} catch(e) {
  console.error("Failed:", e.message);
}
