const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function testLogin(username, password) {
  try {
    const user = await prisma.user.findUnique({
      where: { username }
    });
    if (!user) {
      console.log("User not found in DB.");
      return;
    }
    const isValid = await bcrypt.compare(password, user.password);
    console.log("Password valid:", isValid);
  } catch (err) {
    console.error("Error:", err);
  }
}

testLogin('teacher', 'teacher123').then(() => process.exit(0));
