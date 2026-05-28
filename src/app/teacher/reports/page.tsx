import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "../dashboard/page.module.css";
import ReportExporter from "@/components/ReportExporter";

export default async function ReportsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  // Fetch all students with their attendance, submissions, and classroom
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    include: {
      attendances: true,
      submissions: true,
      classroom: true
    },
    orderBy: { name: "asc" }
  });

  const totalAssignments = await prisma.assignment.count();

  // Sort top 5 students by score for the preview
  const topStudents = [...students].map(student => {
    const totalScore = student.submissions.reduce((sum, sub) => sum + (sub.score || 0), 0);
    return { ...student, Total_Score: totalScore };
  }).sort((a, b) => b.Total_Score - a.Total_Score).slice(0, 5);

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>รายงานและส่งออกข้อมูล</h1>
        <p className={styles.subtitle}>ดาวน์โหลดข้อมูลการเข้าเรียนและคะแนนเป็นไฟล์ PDF หรือ Excel</p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>ส่งออกรายงาน</h2>
        <p style={{ color: 'var(--text-muted)' }}>เลือกรูปแบบไฟล์ที่ต้องการบันทึกข้อมูลของนักเรียนทั้งหมด</p>
        
        <ReportExporter studentsData={students} totalAssignments={totalAssignments} />
      </div>

      <div className={styles.grid} style={{ marginTop: '2rem' }}>
        {/* Basic Preview */}
        <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>สรุปคะแนนรวมสูงสุด 5 อันดับ</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>ชื่อ-นามสกุล</th>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>คะแนนรวม</th>
              </tr>
            </thead>
            <tbody>
              {topStudents.map(student => (
                  <tr key={student.username}>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>{student.name}</td>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>{student.Total_Score}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
