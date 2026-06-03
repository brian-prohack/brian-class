import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "./page.module.css";
import CreateAssignmentForm from "@/components/CreateAssignmentForm";
import Link from "next/link";
import { Calendar, CheckCircle } from "lucide-react";
import CancelAssignmentButton from "@/components/CancelAssignmentButton";

export default async function AssignmentsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  const assignments = await prisma.assignment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      classroom: true,
      _count: { select: { submissions: true } },
      submissions: {
        where: { status: "SUBMITTED" }
      }
    }
  });

  const classrooms = await prisma.classroom.findMany({
    orderBy: { name: "asc" }
  });

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>จัดการงานและการบ้าน</h1>
      </div>

      <div className={styles.grid}>
        <div>
          {assignments.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              ยังไม่มีการมอบหมายงาน
            </div>
          ) : (
            assignments.map(assignment => (
              <div key={assignment.id} className={`glass-panel ${styles.assignmentCard}`}>
                <div>
                  <h3 className={styles.assignmentTitle}>
                    {assignment.title}
                    {assignment.classroom ? ` (${assignment.classroom.name})` : ''}
                  </h3>
                  <div className={styles.assignmentMeta}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={14} /> 
                      กำหนดส่ง: {new Date(assignment.dueDate).toLocaleDateString('th-TH')}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <CheckCircle size={14} /> 
                      ส่งแล้ว: {assignment.submissions.length} / {assignment._count.submissions} คน
                    </span>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <Link href={`/teacher/assignments/${assignment.id}`} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                      ตรวจงาน
                    </Link>
                    <CancelAssignmentButton assignmentId={assignment.id} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className={`glass-panel ${styles.formCard}`}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>สร้างงานใหม่</h2>
          <CreateAssignmentForm classrooms={classrooms} />
        </div>
      </div>
    </div>
  );
}
