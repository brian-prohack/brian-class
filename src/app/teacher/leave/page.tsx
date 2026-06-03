import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "@/app/teacher/dashboard/page.module.css";
import Link from "next/link";
import { MessageSquare, CheckCircle, XCircle, Clock } from "lucide-react";
import ProfilePictureUploader from "@/components/ProfilePictureUploader"; // Just for reusing some styles if needed, but we'll use inline

export default async function TeacherLeaveRequestsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  const leaves = await prisma.leaveRequest.findMany({
    include: { student: { select: { name: true, username: true, profilePicture: true } } },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>ระบบจัดการการลา</h1>
          <p className={styles.subtitle}>รายการขอลากิจ/ลาป่วยของนักเรียน</p>
        </div>
      </header>

      <div className="glass-panel">
        {leaves.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <p>ไม่มีรายการขออนุญาตลา</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {leaves.map(leave => (
              <Link key={leave.id} href={`/teacher/leave/${leave.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface)', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundImage: leave.student.profilePicture ? `url(${leave.student.profilePicture})` : 'none', backgroundSize: 'cover' }}>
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
                        <h3 style={{ fontWeight: 600, fontSize: '1.125rem' }}>{leave.student.name} ({leave.student.username})</h3>
                      </div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-main)', marginTop: '0.25rem' }}>เหตุผล: {leave.reason}</p>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        วันที่: {leave.startDate.toLocaleDateString('th-TH')} - {leave.endDate.toLocaleDateString('th-TH')}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ 
                      padding: '0.5rem 1rem', 
                      borderRadius: '999px', 
                      fontSize: '0.875rem', 
                      fontWeight: 500,
                      backgroundColor: leave.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.1)' : leave.status === 'REJECTED' ? 'rgba(239, 68, 68, 0.1)' : leave.status === 'CANCELED' ? 'rgba(107, 114, 128, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: leave.status === 'APPROVED' ? 'var(--success)' : leave.status === 'REJECTED' ? 'var(--danger)' : leave.status === 'CANCELED' ? 'var(--text-muted)' : 'var(--warning)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      {leave.status === 'APPROVED' ? <CheckCircle size={16}/> : leave.status === 'REJECTED' ? <XCircle size={16}/> : leave.status === 'CANCELED' ? <XCircle size={16}/> : <Clock size={16}/>}
                      {leave.status === 'APPROVED' ? 'อนุมัติแล้ว' : leave.status === 'REJECTED' ? 'ไม่อนุมัติ' : leave.status === 'CANCELED' ? 'ยกเลิกแล้ว' : 'รอพิจารณา'}
                    </span>
                    <MessageSquare size={20} style={{ color: 'var(--primary)' }} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
