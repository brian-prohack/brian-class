import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "../../teacher/dashboard/page.module.css";
import { FileText, CheckCircle } from "lucide-react";
import ProfilePictureUploader from "@/components/ProfilePictureUploader";

export default async function StudentDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  const student = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      submissions: {
        include: { assignment: true }
      },
      attendances: true
    }
  });

  if (!student) return null;

  const pendingTasks = student.submissions.filter(s => s.status === "PENDING");
  const completedTasks = student.submissions.filter(s => s.status === "SUBMITTED");
  
  const presentCount = student.attendances.filter(a => a.status === "PRESENT").length;
  const absentCount = student.attendances.filter(a => a.status === "ABSENT").length;
  const lateCount = student.attendances.filter(a => a.status === "LATE").length;
  const sickCount = student.attendances.filter(a => a.status === "SICK").length;
  const leaveCount = student.attendances.filter(a => a.status === "LEAVE").length;

  return (
    <div className={styles.container}>
      <header className={styles.header} style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <ProfilePictureUploader currentUrl={student.profilePicture} userId={student.id} />
        <div>
          <h1 className={styles.title}>สวัสดี, {student.name}</h1>
          <p className={styles.subtitle}>รหัสนักเรียน: {student.username}</p>
        </div>
      </header>

      <div className={styles.grid}>
        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper} style={{ backgroundColor: 'var(--warning)' }}>
            <FileText size={28} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>งานที่ยังไม่ส่ง</div>
            <div className={styles.statValue}>{pendingTasks.length}</div>
          </div>
        </div>

        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper} style={{ backgroundColor: 'var(--success)' }}>
            <CheckCircle size={28} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>งานที่ส่งแล้ว</div>
            <div className={styles.statValue}>{completedTasks.length}</div>
          </div>
        </div>
      </div>

      {/* สถิติการเช็คชื่อเข้าเรียนแบบ Responsive */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: "1rem",
        marginBottom: "2.5rem"
      }}>
        {/* มาเรียน */}
        <div className="glass-panel" style={{ 
          padding: "1.25rem", 
          display: "flex", 
          flexDirection: "column", 
          justifyContent: "space-between",
          gap: "0.75rem",
          borderLeft: "4px solid #2ecc71"
        }}>
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500 }}>มาเรียน</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: "1.75rem", fontWeight: 700, color: "#2ecc71" }}>{presentCount}</span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>ครั้ง</span>
          </div>
        </div>

        {/* มาสาย */}
        <div className="glass-panel" style={{ 
          padding: "1.25rem", 
          display: "flex", 
          flexDirection: "column", 
          justifyContent: "space-between",
          gap: "0.75rem",
          borderLeft: "4px solid #f1c40f"
        }}>
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500 }}>มาสาย</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: "1.75rem", fontWeight: 700, color: "#f1c40f" }}>{lateCount}</span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>ครั้ง</span>
          </div>
        </div>

        {/* ขาดเรียน */}
        <div className="glass-panel" style={{ 
          padding: "1.25rem", 
          display: "flex", 
          flexDirection: "column", 
          justifyContent: "space-between",
          gap: "0.75rem",
          borderLeft: "4px solid #e74c3c"
        }}>
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500 }}>ขาดเรียน</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: "1.75rem", fontWeight: 700, color: "#e74c3c" }}>{absentCount}</span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>ครั้ง</span>
          </div>
        </div>

        {/* ลากิจ */}
        <div className="glass-panel" style={{ 
          padding: "1.25rem", 
          display: "flex", 
          flexDirection: "column", 
          justifyContent: "space-between",
          gap: "0.75rem",
          borderLeft: "4px solid #3498db"
        }}>
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500 }}>ลากิจ</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: "1.75rem", fontWeight: 700, color: "#3498db" }}>{leaveCount}</span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>ครั้ง</span>
          </div>
        </div>

        {/* ลาป่วย */}
        <div className="glass-panel" style={{ 
          padding: "1.25rem", 
          display: "flex", 
          flexDirection: "column", 
          justifyContent: "space-between",
          gap: "0.75rem",
          borderLeft: "4px solid #9b59b6"
        }}>
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500 }}>ลาป่วย</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: "1.75rem", fontWeight: 700, color: "#9b59b6" }}>{sickCount}</span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>ครั้ง</span>
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>งานที่ค้างส่ง (Pending Tasks)</h2>
          <div className={`glass-panel ${styles.card}`}>
            {pendingTasks.length === 0 ? (
              <div className={styles.emptyState}>
                <CheckCircle size={48} style={{ margin: '0 auto 1rem', opacity: 0.5, color: 'var(--success)' }} />
                <p>คุณส่งงานครบหมดแล้ว เยี่ยมมาก!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {pendingTasks.map(task => (
                  <div key={task.id} style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <h4 style={{ fontWeight: 600 }}>{task.assignment.title}</h4>
                      <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', backgroundColor: 'var(--warning)', color: 'white', borderRadius: '4px' }}>ค้างส่ง</span>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      กำหนดส่ง: {new Date(task.assignment.dueDate).toLocaleDateString('th-TH')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
