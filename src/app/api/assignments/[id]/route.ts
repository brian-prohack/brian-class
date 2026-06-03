import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET: Return the attachment URL for the assignment (download link).
 * DELETE: Cancel the assignment (only by teacher).
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await params;

  const assignment = await prisma.assignment.findUnique({
    where: { id: resolvedParams.id },
    select: { attachmentUrl: true },
  });

  if (!assignment) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  return NextResponse.json({ attachmentUrl: assignment.attachmentUrl });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await params;

  // Delete the assignment and related submissions
  await prisma.submission.deleteMany({ where: { assignmentId: resolvedParams.id } });
  const deleted = await prisma.assignment.delete({ where: { id: resolvedParams.id } });

  // Notifications via Web Push or Phone will be added here
  try {
    const settings = await prisma.settings.findUnique({ where: { id: "1" } });
    if (settings) {
      // Placeholder for phone notification
      const message = `\\n❌ งาน "${deleted.title}" ถูกยกเลิกโดยครูแล้ว`;
      console.log("Phone Notification Placeholder:", message);
    }
  } catch (e) {
    console.error("Notify error on cancel:", e);
  }

  return NextResponse.json({ success: true });
}
