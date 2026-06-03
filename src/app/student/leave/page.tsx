import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "../../teacher/dashboard/page.module.css";
import Link from "next/link";
import { PlusCircle, MessageSquare } from "lucide-react";

export default async function LeaveRequestsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  const leaves = await prisma.leaveRequest.findMany({
    where: { studentId: session.user.id },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className={styles.container}>
      <header className={styles.header} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className={styles.title}>ประวัติการลากิจ/ลาป่วย</h1>
          <p className={styles.subtitle}>รายการยื่นขออนุญาตลาของคุณ</p>
        </div>
        <Link href="/student/leave/new" className="btn btn-primary" style={{ display: 'inline-flex', gap: '0.5rem' }}>
          <PlusCircle size={20} /> ยื่นใบลา
        </Link>
      </header>

      <div className="glass-panel">
        {leaves.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <p>ยังไม่มีประวัติการยื่นใบลา</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {leaves.map(leave => (
              <Link key={leave.id} href={`/student/leave/${leave.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface)', transition: 'transform 0.2s' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '6px', 
                        fontSize: '0.75rem', 
                        fontWeight: 600,
                        backgroundColor: leave.leaveType === 'PERSONAL' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: leave.leaveType === 'PERSONAL' ? 'var(--primary)' : 'var(--danger)'
                      }}>
                        {leave.leaveType === 'PERSONAL' ? 'ลากิจ' : 'ลาป่วย'}
                      </span>
                      <h3 style={{ fontWeight: 600, fontSize: '1.125rem' }}>{leave.reason}</h3>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      วันที่ลา: {leave.startDate.toLocaleDateString('th-TH')} - {leave.endDate.toLocaleDateString('th-TH')}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ 
                      padding: '0.5rem 1rem', 
                      borderRadius: '999px', 
                      fontSize: '0.875rem', 
                      fontWeight: 500,
                      backgroundColor: leave.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.1)' : leave.status === 'REJECTED' ? 'rgba(239, 68, 68, 0.1)' : leave.status === 'CANCELED' ? 'rgba(107, 114, 128, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: leave.status === 'APPROVED' ? 'var(--success)' : leave.status === 'REJECTED' ? 'var(--danger)' : leave.status === 'CANCELED' ? 'var(--text-muted)' : 'var(--warning)'
                    }}>
                      {leave.status === 'APPROVED' ? 'อนุมัติแล้ว' : leave.status === 'REJECTED' ? 'ไม่อนุมัติ' : leave.status === 'CANCELED' ? 'ยกเลิกแล้ว' : 'รอการพิจารณา'}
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
