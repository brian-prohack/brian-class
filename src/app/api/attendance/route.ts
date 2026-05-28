import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { qrCode, userId, status, dateStr } = await request.json();
    
    // Determine target date string in YYYY-MM-DD
    let targetDateStrLocal = dateStr;
    if (!targetDateStrLocal) {
       targetDateStrLocal = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" });
    }
    
    // Calculate UTC boundaries for Thai timezone (UTC+7)
    const [year, month, day] = targetDateStrLocal.split('-').map(Number);
    // Midnight in Thailand is 17:00 UTC the previous day
    const startOfDayUTC = new Date(Date.UTC(year, month - 1, day, -7, 0, 0, 0));
    const endOfDayUTC = new Date(startOfDayUTC.getTime() + 86400000);
    
    let targetUserId = userId;

    if (qrCode && !userId) {
      const student = await prisma.user.findUnique({ where: { qrCode } });
      if (!student) {
        return NextResponse.json({ error: "Student not found with this QR Code" }, { status: 404 });
      }
      targetUserId = student.id;
    }

    if (!targetUserId) {
      return NextResponse.json({ error: "Missing student identifier" }, { status: 400 });
    }

    // Upsert attendance for this Thai day
    const existing = await prisma.attendance.findFirst({
      where: {
        userId: targetUserId,
        date: { gte: startOfDayUTC, lt: endOfDayUTC }
      }
    });

    // If scanning for today, use current time. If backdating, use noon Thai time to be safe inside the day.
    const isToday = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" }) === targetDateStrLocal;
    const saveDate = isToday ? new Date() : new Date(Date.UTC(year, month - 1, day, 5, 0, 0, 0)); // 5:00 UTC = 12:00 Thai

    if (existing) {
      const updated = await prisma.attendance.update({
        where: { id: existing.id },
        data: { status: status || "PRESENT", date: saveDate }
      });
      return NextResponse.json({ success: true, attendance: updated });
    } else {
      const created = await prisma.attendance.create({
        data: {
          userId: targetUserId,
          status: status || "PRESENT",
          date: saveDate
        }
      });
      return NextResponse.json({ success: true, attendance: created });
    }

  } catch (error) {
    console.error("Attendance error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
