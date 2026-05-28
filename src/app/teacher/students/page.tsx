import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "./page.module.css";
import ImportStudentForm from "@/components/ImportStudentForm";

import ResetPasswordButton from "@/components/ResetPasswordButton";
import DeleteStudentButton from "@/components/DeleteStudentButton";
import StudentTable from "@/components/StudentTable";
import { User } from "lucide-react";

export default async function StudentsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    include: { classroom: true },
    orderBy: { name: "asc" }
  });

  const classrooms = await prisma.classroom.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>รายชื่อนักเรียน</h1>
        <ImportStudentForm classrooms={classrooms} />
      </div>

      <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'rgba(56, 103, 214, 0.1)', borderRadius: 'var(--radius)', color: 'var(--primary)' }}>
        <strong>💡 ข้อมูลการเข้าระบบของนักเรียน:</strong><br />
        หากตอนอัปโหลด CSV <u>ไม่มี</u> คอลัมน์ "รหัสผ่าน" ระบบจะตั้งรหัสผ่านให้เป็น <b>"รหัสนักเรียน"</b> อัตโนมัติ (เช่น รหัสนักเรียน s001 รหัสผ่านก็คือ s001)
      </div>

      <div className="glass-panel">
        <StudentTable students={students} classrooms={classrooms} />
      </div>
    </div>
  );
}
