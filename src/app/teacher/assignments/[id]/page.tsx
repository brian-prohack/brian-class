import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "../page.module.css";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Download } from "lucide-react";
import GradingForm from "@/components/GradingForm";
import CancelAssignmentButton from "@/components/CancelAssignmentButton";

export default async function AssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  const resolvedParams = await params;
  const assignmentId = resolvedParams.id;

  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      submissions: {
        include: { user: true },
        orderBy: { user: { name: 'asc' } }
      }
    }
  });

  if (!assignment) {
    return <div>ไม่พบข้อมูลงานนี้</div>;
  }

  // Serialize for Client Component
  const serializedSubmissions = assignment.submissions.map(sub => ({
    id: sub.id,
    userId: sub.userId,
    status: sub.status,
    score: sub.score,
    feedback: sub.feedback,
    userName: sub.user.name,
    userUsername: sub.user.username,
    attachmentUrl: sub.attachmentUrl,
  }));

  return (
    <div>
      <div className={styles.header}>
        <div>
          <Link href="/teacher/assignments" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            <ArrowLeft size={16} /> กลับไปหน้ารายการงาน
          </Link>
          <h1 className={styles.title}>{assignment.title}</h1>
          <p className={styles.subtitle} style={{ whiteSpace: 'pre-wrap' }}>{assignment.description || "ไม่มีรายละเอียดเพิ่มเติม"}</p>
          {assignment.attachmentUrl && (
            <div style={{ marginTop: '1rem' }}>
              <a href={assignment.attachmentUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                <Download size={16} /> ดาวน์โหลดเอกสารแนบ
              </a>
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>คะแนนเต็ม</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>{assignment.maxScore}</div>
          <CancelAssignmentButton assignmentId={assignment.id} />
        </div>
      </div>

      <div className="glass-panel">
        <GradingForm submissions={serializedSubmissions} maxScore={assignment.maxScore} />
      </div>
    </div>
  );
}
