import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "@/app/teacher/dashboard/page.module.css";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LeaveChat from "@/components/LeaveChat";
import LeaveApprovalControls from "@/components/LeaveApprovalControls";

export default async function TeacherLeaveDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  const resolvedParams = await params;

  const leave = await prisma.leaveRequest.findUnique({
    where: { id: resolvedParams.id },
    include: {
      student: true,
      messages: {
        include: { sender: { select: { name: true, role: true, profilePicture: true } } },
        orderBy: { createdAt: 'asc' }
      }
    }
  });

  if (!leave) return <div>ไม่พบข้อมูลการลา</div>;

  const serializedMessages = leave.messages.map(m => ({
    ...m,
    createdAt: m.createdAt.toISOString()
  }));

  return (
    <div className={styles.container}>
      <header className={styles.header} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Link href="/teacher/leave" className="btn" style={{ padding: '0.5rem' }}>
          <ArrowLeft size={24} />
        </Link>
        <div>
          <h1 className={styles.title}>รายละเอียดการลา</h1>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundImage: leave.student.profilePicture ? `url(${leave.student.profilePicture})` : 'none', backgroundSize: 'cover' }}>
                {!leave.student.profilePicture && leave.student.name.charAt(0)}
              </div>
              <div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ 
                    padding: '0.2rem 0.4rem', 
                    borderRadius: '4px', 
                    fontSize: '0.7rem', 
                    fontWeight: 600,
                    backgroundColor: leave.leaveType === 'PERSONAL' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: leave.leaveType === 'PERSONAL' ? 'var(--primary)' : 'var(--danger)'
                  }}>
                    {leave.leaveType === 'PERSONAL' ? 'ลากิจ' : 'ลาป่วย'}
                  </span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{leave.student.name} ({leave.student.username})</h3>
                </div>
                <p style={{ color: 'var(--text-main)', marginTop: '0.25rem', fontWeight: 500 }}>เหตุผล: {leave.reason}</p>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  วันที่ลา: {leave.startDate.toLocaleDateString('th-TH')} - {leave.endDate.toLocaleDateString('th-TH')}
                </p>
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem' }}>
              <span style={{ 
                padding: '0.5rem 1rem', 
                borderRadius: '999px', 
                fontSize: '0.875rem', 
                fontWeight: 500,
                backgroundColor: leave.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.1)' : leave.status === 'REJECTED' ? 'rgba(239, 68, 68, 0.1)' : leave.status === 'CANCELED' ? 'rgba(107, 114, 128, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                color: leave.status === 'APPROVED' ? 'var(--success)' : leave.status === 'REJECTED' ? 'var(--danger)' : leave.status === 'CANCELED' ? 'var(--text-muted)' : 'var(--warning)'
              }}>
                สถานะ: {leave.status === 'APPROVED' ? 'อนุมัติแล้ว' : leave.status === 'REJECTED' ? 'ไม่อนุมัติ' : leave.status === 'CANCELED' ? 'ยกเลิกแล้ว' : 'รอการพิจารณา'}
              </span>
              <LeaveApprovalControls leaveId={leave.id} initialStatus={leave.status} />
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--surface)' }}>
            <h3 style={{ fontWeight: 600 }}>ข้อความแชทกับนักเรียน</h3>
          </div>
          <LeaveChat leaveId={leave.id} initialMessages={serializedMessages} currentUserId={session.user.id} />
        </div>
      </div>
    </div>
  );
}
