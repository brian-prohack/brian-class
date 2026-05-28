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

    const { title, description, maxScore, attachmentUrl, assignments } = await request.json();
    
    if (!title || !assignments || !Array.isArray(assignments) || assignments.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const createdAssignments = [];
    
    for (const assignmentData of assignments) {
      const assignment = await prisma.assignment.create({
        data: {
          title,
          description,
          attachmentUrl,
          dueDate: new Date(assignmentData.dueDate),
          maxScore: parseFloat(maxScore) || 100,
          classroomId: assignmentData.classroomId,
        }
      });
      createdAssignments.push(assignment);

      // Auto-create pending submissions for students in this classroom
      const students = await prisma.user.findMany({ 
        where: { 
          role: "STUDENT",
          classroomId: assignmentData.classroomId 
        } 
      });
      
      if (students.length > 0) {
        await prisma.submission.createMany({
          data: students.map(student => ({
            userId: student.id,
            assignmentId: assignment.id,
            status: "PENDING",
          }))
        });
      }
    }

    // Send LINE Notify if token is set
    try {
      const settings = await prisma.settings.findUnique({ where: { id: "1" } });
      if (settings && settings.lineNotifyToken) {
        // Send a generalized notification
        const message = `\n📢 มีงานใหม่สั่งแล้ว!\n\n📝 เรื่อง: ${title}\n⭐ คะแนนเต็ม: ${maxScore} คะแนน\n\nรีบเข้าไปดูรายละเอียดในระบบด้วยนะเด็กๆ!`;
        
        await fetch('https://notify-api.line.me/api/notify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Bearer ${settings.lineNotifyToken}`
          },
          body: new URLSearchParams({ message })
        });
      }
    } catch (notifyError) {
      console.error("LINE Notify error:", notifyError);
    }

    return NextResponse.json({ success: true, assignments: createdAssignments });
  } catch (error) {
    console.error("Create assignment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
