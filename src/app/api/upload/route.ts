import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.formData();
    const file: File | null = data.get("file") as unknown as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create unique filename
    const ext = file.name.split('.').pop() || '';
    const filename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;

    // Upload to local public directory
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    
    try {
      await fs.mkdir(uploadDir, { recursive: true });
    } catch (e) {
      console.error("Error creating uploads directory", e);
    }

    const filePath = path.join(uploadDir, filename);
    await fs.writeFile(filePath, buffer);

    // Public URL
    const publicUrl = `/uploads/${filename}`;

    return NextResponse.json({ url: publicUrl });

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
