import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    
    if (!Array.isArray(data)) {
      return NextResponse.json({ error: "Invalid data format" }, { status: 400 });
    }

    const defaultPassword = await bcrypt.hash("123456", 10);

    let importedCount = 0;

    for (const row of data) {
      // Find the appropriate keys regardless of case or whitespace
      // Find the appropriate keys regardless of case, whitespace, or hidden characters
      const getVal = (possibleKeys: string[]) => {
        const cleanStr = (s: string) => s.replace(/[\s\uFEFF\xA0]/g, '').toLowerCase();
        
        const matchingKey = Object.keys(row).find(k => 
          possibleKeys.some(pkey => cleanStr(k) === cleanStr(pkey))
        );
        return matchingKey ? row[matchingKey]?.toString().trim() : undefined;
      };

      // Try to find username/id and name using various common Thai/English terms
      const keys = Object.keys(row);
      const username = getVal(["username", "id", "รหัสนักเรียน", "เลขประจำตัว", "รหัส", "student_id"]) || (keys[0] ? row[keys[0]]?.toString().trim() : undefined);
      const name = getVal(["name", "ชื่อ", "ชื่อ-นามสกุล", "ชื่อสกุล", "ชื่อนามสกุล", "ชื่อ - นามสกุล", "ชื่อ - สกุล"]) || (keys[1] ? row[keys[1]]?.toString().trim() : undefined);
      const classroomId = row.classroomId;
      
      const qrCode = getVal(["qrcode", "qr", "คิวอาร์โค้ด"]) || `${username}-QR`;
      const plainPassword = getVal(["password", "รหัสผ่าน", "pass"]) || (keys[2] ? row[keys[2]]?.toString().trim() : undefined) || username;

      if (!username || !name) continue;

      const userPassword = plainPassword ? await bcrypt.hash(plainPassword, 10) : defaultPassword;

      await prisma.user.upsert({
        where: { username },
        update: {
          name,
          qrCode: qrCode || undefined,
          classroomId: classroomId || undefined
        },
        create: {
          username,
          password: userPassword,
          name,
          role: "STUDENT",
          qrCode: qrCode || undefined,
          mustChangePassword: true,
          classroomId: classroomId || undefined
        }
      });
      importedCount++;
    }

    return NextResponse.json({ success: true, imported: importedCount });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
