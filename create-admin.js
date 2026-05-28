const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const username = 'admin';
  const rawPassword = 'adminpassword';
  const name = 'ผู้ดูแลระบบ';

  console.log(`Checking if admin user exists...`);
  const existingAdmin = await prisma.user.findUnique({
    where: { username }
  });

  if (existingAdmin) {
    console.log('Admin user already exists!');
    return;
  }

  const hashedPassword = await bcrypt.hash(rawPassword, 10);
  
  await prisma.user.create({
    data: {
      username,
      password: hashedPassword,
      name,
      role: 'ADMIN',
      mustChangePassword: false
    }
  });

  console.log('✅ Admin user created successfully');
  console.log(`Username: ${username}`);
  console.log(`Password: ${rawPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
