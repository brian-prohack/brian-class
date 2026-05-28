import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "./page.module.css";
import AttendanceManager from "@/components/AttendanceManager";

export default async function AttendancePage({ searchParams }: { searchParams: { date?: string } }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  // Fetch all students
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: { id: true, username: true, name: true, qrCode: true, classroom: { select: { id: true, name: true } } },
    orderBy: { name: "asc" }
  });

  // Get current date string in Thai timezone (YYYY-MM-DD)
  const now = new Date();
  const dateStr = searchParams.date || now.toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" });
  
  // Calculate UTC boundaries for Thai timezone (UTC+7)
  const [year, month, day] = dateStr.split('-').map(Number);
  const startOfDayUTC = new Date(Date.UTC(year, month - 1, day, -7, 0, 0, 0));
  const endOfDayUTC = new Date(startOfDayUTC.getTime() + 86400000);

  // Fetch target date's attendance
  const dateAttendance = await prisma.attendance.findMany({
    where: {
      date: { gte: startOfDayUTC, lt: endOfDayUTC }
    },
    select: { id: true, userId: true, status: true, date: true }
  });

  // Serialize dates for client
  const serializedAttendance = dateAttendance.map(a => ({
    ...a,
    date: a.date.toISOString()
  }));

  // Create a display date for the title using Thai formatting
  const displayDate = new Date(Date.UTC(year, month - 1, day, 5, 0, 0, 0));

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>ระบบจัดการการเช็คชื่อ</h1>
          <p className={styles.subtitle}>ประจำวันที่ {displayDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </header>

      <AttendanceManager 
        students={students} 
        todayAttendance={serializedAttendance} 
        targetDateStr={dateStr}
      />
    </div>
  );
}
