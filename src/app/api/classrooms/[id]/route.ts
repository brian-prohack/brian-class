import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { name } = await request.json();

    if (!name) {
      return NextResponse.json({ error: "Classroom name is required" }, { status: 400 });
    }

    // Check if name already exists for another classroom
    const existing = await prisma.classroom.findFirst({
      where: { 
        name,
        id: { not: id }
      }
    });

    if (existing) {
      return NextResponse.json({ error: "Classroom name already exists" }, { status: 400 });
    }

    const classroom = await prisma.classroom.update({
      where: { id },
      data: { name }
    });

    return NextResponse.json({ success: true, classroom });
  } catch (error) {
    console.error("Update classroom error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if there are students in this classroom
    const classroom = await prisma.classroom.findUnique({
      where: { id },
      include: {
        _count: {
          select: { students: true }
        }
      }
    });

    if (!classroom) {
      return NextResponse.json({ error: "Classroom not found" }, { status: 404 });
    }

    if (classroom._count.students > 0) {
      return NextResponse.json({ 
        error: "Cannot delete classroom with students. Please reassign or delete the students first." 
      }, { status: 400 });
    }

    await prisma.classroom.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete classroom error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
