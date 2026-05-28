import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let leaveRequests;
    
    if (session.user.role === "TEACHER") {
      leaveRequests = await prisma.leaveRequest.findMany({
        include: { student: { select: { name: true, username: true, profilePicture: true } } },
        orderBy: { createdAt: 'desc' }
      });
    } else {
      leaveRequests = await prisma.leaveRequest.findMany({
        where: { studentId: session.user.id },
        orderBy: { createdAt: 'desc' }
      });
    }

    return NextResponse.json(leaveRequests);
  } catch (error) {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reason, startDate, endDate } = await request.json();

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        studentId: session.user.id,
        reason,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      }
    });

    return NextResponse.json(leaveRequest);
  } catch (error) {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
