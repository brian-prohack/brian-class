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

    let settings = await prisma.settings.findUnique({
      where: { id: "1" }
    });

    if (!settings) {
      settings = await prisma.settings.create({ data: { id: "1" } });
    }
    // Ensure VAPID keys exist
    if (!settings.vapidPublicKey || !settings.vapidPrivateKey) {
      const webpush = require('web-push');
      const { publicKey, privateKey } = webpush.generateVAPIDKeys();
      settings = await prisma.settings.update({
        where: { id: "1" },
        data: { vapidPublicKey: publicKey, vapidPrivateKey: privateKey },
      });
    }
    return NextResponse.json({ settings: { ...settings, vapidPublicKey: settings.vapidPublicKey } });
  } catch (error) {
    console.error("Fetch settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { vapidPublicKey, vapidPrivateKey } = await request.json();

    const settings = await prisma.settings.upsert({
      where: { id: "1" },
      update: { vapidPublicKey, vapidPrivateKey },
      create: { id: "1", vapidPublicKey, vapidPrivateKey }
    });

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
