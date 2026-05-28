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

    const { submissionId, score, feedback } = await request.json();
    
    if (!submissionId) {
      return NextResponse.json({ error: "Missing submission ID" }, { status: 400 });
    }

    const updated = await prisma.submission.update({
      where: { id: submissionId },
      data: {
        score: score ? Number(score) : null,
        feedback: feedback || null,
        status: score !== null && score !== undefined && score !== "" ? "SUBMITTED" : "PENDING"
      }
    });

    return NextResponse.json({ success: true, submission: updated });
  } catch (error) {
    console.error("Grade error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
