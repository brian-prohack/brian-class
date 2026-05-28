import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const classrooms = await prisma.classroom.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { students: true }
        }
      }
    });

    return NextResponse.json({ classrooms });
  } catch (error) {
    console.error("Fetch classrooms error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name } = await request.json();
    
    if (!name) {
      return NextResponse.json({ error: "Classroom name is required" }, { status: 400 });
    }

    // Check if name already exists
    const existing = await prisma.classroom.findUnique({
      where: { name }
    });

    if (existing) {
      return NextResponse.json({ error: "Classroom name already exists" }, { status: 400 });
    }

    const classroom = await prisma.classroom.create({
      data: { name }
    });

    return NextResponse.json({ success: true, classroom });
  } catch (error) {
    console.error("Create classroom error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
