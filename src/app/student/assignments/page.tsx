import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "../../teacher/dashboard/page.module.css";
import { CheckCircle, Clock, Download } from "lucide-react";
import SubmitAssignmentButton from "@/components/SubmitAssignmentButton";

export default async function StudentAssignmentsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  const submissions = await prisma.submission.findMany({
    where: { userId: session.user.id },
    include: { assignment: true },
    orderBy: { assignment: { dueDate: "asc" } }
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>งานของฉัน</h1>
        <p className={styles.subtitle}>รายการงานที่ได้รับมอบหมายทั้งหมด</p>
      </header>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {submissions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            ยังไม่มีงานที่ได้รับมอบหมาย
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {submissions.map(sub => (
              <div key={sub.id} style={{ 
                padding: '1.5rem', 
                border: '1px solid var(--border-color)', 
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                backgroundColor: sub.status === "SUBMITTED" ? 'rgba(16, 185, 129, 0.05)' : 'var(--surface)'
              }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{sub.assignment.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>
                    {sub.assignment.description}
                  </p>
                  {sub.assignment.attachmentUrl && (
                    <div style={{ marginBottom: '1rem' }}>
                      <a href={sub.assignment.attachmentUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                        <Download size={16} /> ดาวน์โหลดเอกสารแนบ
                      </a>
                    </div>
                  )}
                  <div style={{ fontSize: '0.875rem', display: 'flex', gap: '1rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Clock size={16} /> กำหนดส่ง: {new Date(sub.assignment.dueDate).toLocaleDateString('th-TH')}
                    </span>
                    <span style={{ fontWeight: 600 }}>คะแนนเต็ม: {sub.assignment.maxScore}</span>
                  </div>
                  
                  <SubmitAssignmentButton 
                    submissionId={sub.id} 
                    currentAttachment={(sub as any).attachmentUrl} 
                  />
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  <div style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '0.5rem', 
                    padding: '0.5rem 1rem', 
                    borderRadius: '99px',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    backgroundColor: sub.status === "SUBMITTED" ? 'rgba(16, 185, 129, 0.1)' : (sub.attachmentUrl ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)'),
                    color: sub.status === "SUBMITTED" ? 'var(--success)' : (sub.attachmentUrl ? 'var(--danger, #ef4444)' : 'var(--warning)'),
                    marginBottom: '1rem'
                  }}>
                    {sub.status === "SUBMITTED" ? <CheckCircle size={16} /> : <Clock size={16} />}
                    {sub.status === "SUBMITTED" ? "ส่งแล้ว/ตรวจแล้ว" : (sub.attachmentUrl ? "ให้แก้ไขส่งใหม่" : "ค้างส่ง")}
                  </div>

                  {sub.score !== null && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>คะแนนที่ได้</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{sub.score}</div>
                    </div>
                  )}

                  {sub.feedback && (
                    <div style={{ 
                      marginTop: '1rem', 
                      padding: '0.75rem', 
                      backgroundColor: 'rgba(79, 70, 229, 0.05)', 
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      textAlign: 'left',
                      borderLeft: '3px solid var(--primary)'
                    }}>
                      <strong>ครูคอมเมนต์:</strong> {sub.feedback}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
