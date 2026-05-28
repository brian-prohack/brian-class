import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifyDynamicToken } from "@/lib/token";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { token } = await request.json();
    
    if (!token) {
      return NextResponse.json({ error: "Missing token" }, { status: 400 });
    }

    // Verify the dynamic token (default max age is 10 seconds)
    // We can allow up to 15 seconds to account for network latency
    const isValid = verifyDynamicToken(token, 15000);
    
    if (!isValid) {
      return NextResponse.json({ error: "QR Code หมดอายุหรือไม่ถูกต้อง กรุณาสแกนใหม่" }, { status: 400 });
    }

    const studentId = session.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already checked in today
    const existing = await prisma.attendance.findFirst({
      where: {
        userId: studentId,
        date: { gte: today }
      }
    });

    if (existing) {
      // If already recorded today, you might want to allow update or just say already recorded.
      // We will say already recorded.
      return NextResponse.json({ message: "เช็คชื่อแล้ววันนี้", attendance: existing });
    }

    // Record new attendance
    const attendance = await prisma.attendance.create({
      data: {
        userId: studentId,
        date: new Date(),
        status: "PRESENT",
      }
    });

    return NextResponse.json({ success: true, message: "เช็คชื่อสำเร็จ", attendance });
  } catch (error) {
    console.error("Student scan error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
