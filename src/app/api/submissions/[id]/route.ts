import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { attachmentUrl } = await request.json();

    if (!attachmentUrl) {
      return NextResponse.json({ error: "Missing file attachment" }, { status: 400 });
    }

    const resolvedParams = await params;

    const submission = await prisma.submission.findUnique({
      where: { id: resolvedParams.id },
      include: { assignment: true, user: true }
    });

    if (!submission || submission.userId !== session.user.id) {
      return NextResponse.json({ error: "Submission not found or unauthorized" }, { status: 404 });
    }

    const updated = await prisma.submission.update({
      where: { id: resolvedParams.id },
      data: {
        attachmentUrl,
        status: "SUBMITTED",
        submittedAt: new Date(),
        score: null,
        feedback: null
      }
    });

    // Notifications via Web Push or Phone will be added here
    try {
      const settings = await prisma.settings.findUnique({ where: { id: "1" } });
      if (settings) {
        // Placeholder for phone notification
        const message = `\\n📤 มีการส่งงานใหม่!\\n\\nนักเรียน: ${submission.user.name}\\nงาน: ${submission.assignment.title}\\nสถานะ: ส่งแล้ว`;
        console.log("Phone Notification Placeholder:", message);
      }
    } catch (e) {
      console.error("Notify error:", e);
    }

    return NextResponse.json({ success: true, submission: updated });
  } catch (error) {
    console.error("Submit assignment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
