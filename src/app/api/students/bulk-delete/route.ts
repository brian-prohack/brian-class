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

    const { ids } = await request.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "No student IDs provided" }, { status: 400 });
    }

    // First, delete all related data to avoid foreign key constraints
    await prisma.$transaction([
      prisma.attendance.deleteMany({ where: { userId: { in: ids } } }),
      prisma.submission.deleteMany({ where: { userId: { in: ids } } }),
      prisma.leaveMessage.deleteMany({ where: { senderId: { in: ids } } }),
      prisma.leaveRequest.deleteMany({ where: { studentId: { in: ids } } }),
      // Finally delete the users
      prisma.user.deleteMany({ where: { id: { in: ids } } })
    ]);

    return NextResponse.json({ success: true, count: ids.length });
  } catch (error) {
    console.error("Bulk delete error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
