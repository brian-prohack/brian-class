import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendPushToStudent } from "@/lib/push";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { status } = await request.json();
    
    // Get the leave request first to know the student
    const originalLeave = await prisma.leaveRequest.findUnique({
      where: { id: resolvedParams.id },
      include: { student: true }
    });
    
    if (!originalLeave) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const leaveRequest = await prisma.leaveRequest.update({
      where: { id: resolvedParams.id },
      data: { status }
    });
    
    // Send LINE Notify if status changed to APPROVED or REJECTED
    if (status !== originalLeave.status && (status === 'APPROVED' || status === 'REJECTED')) {
      const leaveTypeName = leaveRequest.leaveType === "PERSONAL" ? "ลากิจ" : "ลาป่วย";
      const statusTh = status === 'APPROVED' ? '✅ อนุมัติแล้ว' : '❌ ไม่อนุมัติ';
      
      await sendPushToStudent(originalLeave.student.id, `
อัปเดตสถานะการลา

👤 นักเรียน: ${originalLeave.student.name}
ประเภท: ${leaveTypeName}
สถานะ: ${statusTh}

ให้นักเรียนเช็คในระบบได้เลยครับ`);
    }
    
    return NextResponse.json(leaveRequest);
  } catch (error) {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role === "TEACHER") {
      // Teacher: Hard delete
      // First delete associated messages
      await prisma.leaveMessage.deleteMany({
        where: { leaveRequestId: resolvedParams.id }
      });
      // Then delete the leave request
      await prisma.leaveRequest.delete({
        where: { id: resolvedParams.id }
      });
      return NextResponse.json({ success: true });
    } else if (session.user.role === "STUDENT") {
      // Student: Soft cancel
      const leaveRequest = await prisma.leaveRequest.findUnique({
        where: { id: resolvedParams.id }
      });

      if (!leaveRequest || leaveRequest.studentId !== session.user.id) {
        return NextResponse.json({ error: "Not found or forbidden" }, { status: 403 });
      }

      if (leaveRequest.status !== "PENDING") {
        return NextResponse.json({ error: "Can only cancel pending requests" }, { status: 400 });
      }

      const updated = await prisma.leaveRequest.update({
        where: { id: resolvedParams.id },
        data: { status: "CANCELED" }
      });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
