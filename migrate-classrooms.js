const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Migrating classrooms...');
  
  // 1. Create a default classroom if it doesn't exist
  let defaultClass = await prisma.classroom.findFirst({
    where: { name: 'ห้องเรียนรวม' }
  });

  if (!defaultClass) {
    defaultClass = await prisma.classroom.create({
      data: { name: 'ห้องเรียนรวม' }
    });
    console.log(`Created default classroom: ${defaultClass.name}`);
  }

  // 2. Assign all existing students without a classroom to this default classroom
  const result = await prisma.user.updateMany({
    where: { 
      role: 'STUDENT',
      classroomId: null
    },
    data: { 
      classroomId: defaultClass.id 
    }
  });

  console.log(`Assigned ${result.count} students to the default classroom.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
