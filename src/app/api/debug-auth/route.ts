import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const results: Record<string, unknown> = {};

  try {
    // Step 1: Check env vars
    results.hasDbUrl = !!process.env.DATABASE_URL;
    results.dbUrlPrefix = process.env.DATABASE_URL?.substring(0, 30) + "...";
    results.hasSecret = !!process.env.NEXTAUTH_SECRET;
    results.nextauthUrl = process.env.NEXTAUTH_URL || "(not set)";

    // Step 2: Test DB connection
    try {
      const userCount = await prisma.user.count();
      results.dbConnected = true;
      results.userCount = userCount;
    } catch (dbErr: unknown) {
      results.dbConnected = false;
      results.dbError = dbErr instanceof Error ? dbErr.message : String(dbErr);
    }

    // Step 3: Try to find teacher user
    try {
      const body = await req.json();
      const username = body.username || "teacher";
      const password = body.password || "teacher123";

      const user = await prisma.user.findUnique({
        where: { username },
        select: { id: true, username: true, password: true, role: true },
      });

      if (user) {
        results.userFound = true;
        results.userRole = user.role;
        results.passwordHashPrefix = user.password.substring(0, 10) + "...";
        const isValid = await bcrypt.compare(password, user.password);
        results.passwordValid = isValid;
      } else {
        results.userFound = false;
      }
    } catch (findErr: unknown) {
      results.findError = findErr instanceof Error ? findErr.message : String(findErr);
    }

    return NextResponse.json(results);
  } catch (err: unknown) {
    return NextResponse.json({
      error: err instanceof Error ? err.message : String(err),
      ...results,
    }, { status: 500 });
  }
}
