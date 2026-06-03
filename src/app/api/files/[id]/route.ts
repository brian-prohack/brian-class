import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const fileId = resolvedParams.id;

    const file = await prisma.uploadedFile.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      return new NextResponse("File not found", { status: 404 });
    }

    // Return the file content with the correct MIME type
    return new NextResponse(file.data as any, {
      headers: {
        "Content-Type": file.mimetype || "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(file.filename)}"`,
        "Cache-Control": "public, max-age=31536000, immutable"
      }
    });

  } catch (error) {
    console.error("File GET error:", error);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
