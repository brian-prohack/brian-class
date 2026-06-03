import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "./page.module.css";
import { Users, FileText, CheckCircle, Clock, Presentation, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  // Fetch all classrooms with students
  const classrooms = await prisma.classroom.findMany({
    include: {
      students: {
        where: { role: "STUDENT" },
      }
    }
  });

  const totalStudents = classrooms.reduce((acc, c) => acc + c.students.length, 0);
  const totalAssignments = await prisma.assignment.count();

  // Get today's date bounds
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Get today's attendance count
  const presentToday = await prisma.attendance.count({
    where: {
      date: { gte: today, lt: tomorrow },
      status: "PRESENT"
    }
  });

  // Fetch recent activities with classroom data
  const recentAttendances = await prisma.attendance.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { 
      user: {
        include: { classroom: true }
      } 
    }
  });

  // Fetch upcoming assignments
  const upcomingAssignments = await prisma.assignment.findMany({
    where: { dueDate: { gte: new Date() } },
    take: 5,
    orderBy: { dueDate: "asc" }
  });

  // Calculate classroom stats for today
  const classroomStats = await Promise.all(classrooms.map(async (classroom) => {
    const studentIds = classroom.students.map(s => s.id);
    
    // Attendance today for this room
    const presentInRoom = await prisma.attendance.count({
      where: {
        userId: { in: studentIds },
        date: { gte: today, lt: tomorrow },
        status: "PRESENT"
      }
    });

    const submittedOrLate = await prisma.submission.count({
      where: {
        userId: { in: studentIds },
        status: { in: ["SUBMITTED", "LATE"] }
      }
    });
    
    const pendingInRoom = (totalAssignments * classroom.students.length) - submittedOrLate;

    return {
      id: classroom.id,
      name: classroom.name,
      totalStudents: classroom.students.length,
      presentToday: presentInRoom,
      pendingWorks: pendingInRoom > 0 ? pendingInRoom : 0
    };
  }));

  // Fetch attendance for the last 7 days
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const pastAttendances = await prisma.attendance.findMany({
    where: {
      date: { gte: sevenDaysAgo },
      status: "PRESENT"
    },
    include: { user: true }
  });

  // Generate the last 7 days array
  const last7Days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(d.getDate() + i);
    last7Days.push(d.toLocaleDateString('th-TH', { month: 'short', day: 'numeric', timeZone: 'Asia/Bangkok' }));
  }

  // Group attendance by room and date
  const roomAttendance7Days = classrooms.map(c => {
    const roomStudentIds = c.students.map(s => s.id);
    const roomAttendances = pastAttendances.filter(a => roomStudentIds.includes(a.userId));
    
    const dateCounts: Record<string, number> = {};
    last7Days.forEach(date => { dateCounts[date] = 0; });
    
    roomAttendances.forEach(a => {
      const d = new Date(a.date).toLocaleDateString('th-TH', { month: 'short', day: 'numeric', timeZone: 'Asia/Bangkok' });
      if (dateCounts[d] !== undefined) {
        dateCounts[d]++;
      }
    });

    return {
      roomName: c.name,
      totalStudents: c.students.length,
      chartData: last7Days.map(date => ({
        date,
        count: dateCounts[date]
      }))
    };
  });

  // Fetch absences for the last 1 month
  const oneMonthAgo = new Date(today);
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

  const pastMonthAbsences = await prisma.attendance.findMany({
    where: {
      date: { gte: oneMonthAgo, lt: tomorrow },
      status: "ABSENT"
    },
    include: {
      user: { include: { classroom: true } }
    }
  });

  // Group absences by classroom
  const absenceByRoom: Record<string, {
    roomName: string,
    absencesCount: number,
    totalStudents: number,
    absentStudents: Record<string, { name: string, count: number }>
  }> = {};

  classrooms.forEach(c => {
    absenceByRoom[c.id] = {
      roomName: c.name,
      absencesCount: 0,
      totalStudents: c.students.length,
      absentStudents: {}
    };
  });

  pastMonthAbsences.forEach(att => {
    if (att.user.classroomId && absenceByRoom[att.user.classroomId]) {
      const room = absenceByRoom[att.user.classroomId];
      room.absencesCount++;
      if (!room.absentStudents[att.userId]) {
        room.absentStudents[att.userId] = { name: att.user.name, count: 0 };
      }
      room.absentStudents[att.userId].count++;
    }
  });

  const absenceStats = Object.values(absenceByRoom).filter(r => r.totalStudents > 0);

  return (
    <div className={styles.container}>
      <header className={styles.header} style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        {session.user.profilePicture ? (
          <img 
            src={session.user.profilePicture} 
            alt="Profile" 
            style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--primary)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
          />
        ) : (
          <div style={{ width: '120px', height: '120px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            {session.user.name ? session.user.name.charAt(0) : 'U'}
          </div>
        )}
        <div>
          <h1 className={styles.title} style={{ margin: '0 0 0.25rem 0' }}>ยินดีต้อนรับ, {session.user.name || 'คุณครู'}</h1>
          <p className={styles.subtitle} style={{ margin: 0 }}>ภาพรวมของห้องเรียนและการจัดการงาน</p>
        </div>
      </header>

      <div className={styles.grid}>
        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper} style={{ backgroundColor: 'var(--primary)' }}>
            <Users size={28} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>นักเรียนทั้งหมด</div>
            <div className={styles.statValue}>{totalStudents}</div>
          </div>
        </div>

        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper} style={{ backgroundColor: 'var(--success)' }}>
            <CheckCircle size={28} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>มาเรียนวันนี้</div>
            <div className={styles.statValue}>{presentToday}</div>
          </div>
        </div>

        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper} style={{ backgroundColor: 'var(--warning)' }}>
            <FileText size={28} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>งานที่สั่งทั้งหมด</div>
            <div className={styles.statValue}>{totalAssignments}</div>
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        <section className={styles.section} style={{ gridColumn: "1 / -1" }}>
          <h2 className={styles.sectionTitle}>
            <Presentation size={20} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.5rem" }} />
            สถิติแยกตามห้องเรียน
          </h2>
          <div className="glass-panel" style={{ overflowX: "auto" }}>
            {classroomStats.length === 0 ? (
              <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>ยังไม่มีข้อมูลห้องเรียน</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <th style={{ padding: "1rem", color: "var(--text-muted)", fontWeight: 600 }}>ห้องเรียน</th>
                    <th style={{ padding: "1rem", color: "var(--text-muted)", fontWeight: 600 }}>จำนวนนักเรียน</th>
                    <th style={{ padding: "1rem", color: "var(--text-muted)", fontWeight: 600 }}>มาเรียนวันนี้</th>
                    <th style={{ padding: "1rem", color: "var(--text-muted)", fontWeight: 600 }}>งานที่ค้างส่ง</th>
                  </tr>
                </thead>
                <tbody>
                  {classroomStats.map((room) => (
                    <tr key={room.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                      <td style={{ padding: "1rem", fontWeight: 600 }}>{room.name}</td>
                      <td style={{ padding: "1rem" }}>{room.totalStudents} คน</td>
                      <td style={{ padding: "1rem" }}>
                        <span style={{ 
                          color: room.presentToday === room.totalStudents && room.totalStudents > 0 ? "var(--success)" : "inherit",
                          fontWeight: room.presentToday === room.totalStudents && room.totalStudents > 0 ? 600 : "normal"
                        }}>
                          {room.presentToday} / {room.totalStudents}
                        </span>
                      </td>
                      <td style={{ padding: "1rem" }}>
                        <span style={{ color: room.pendingWorks > 0 ? "var(--danger)" : "var(--success)", fontWeight: 600 }}>
                          {room.pendingWorks}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      <div className={styles.grid}>


        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>กิจกรรมการเช็คชื่อล่าสุด</h2>
          <div className={`glass-panel ${styles.card}`}>
            {recentAttendances.length === 0 ? (
              <div className={styles.emptyState}>
                <Clock size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p>ยังไม่มีกิจกรรมล่าสุด</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recentAttendances.map(record => (
                  <div key={record.id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ fontWeight: 500 }}>
                        {record.user.name} 
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                          ({record.user.classroom?.name || 'ไม่มีห้อง'})
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(record.createdAt).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}</div>
                    </div>
                    <div style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 600,
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '4px',
                      backgroundColor: record.status === 'PRESENT' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: record.status === 'PRESENT' ? 'var(--success)' : 'var(--danger)',
                      height: 'fit-content'
                    }}>
                      {record.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className={styles.grid}>
        <section className={styles.section} style={{ gridColumn: "1 / -1" }}>
          <h2 className={styles.sectionTitle}>
            <AlertTriangle size={20} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.5rem", color: "var(--danger)" }} />
            อัตราการขาดเรียนและรายชื่อผู้ขาด (ย้อนหลัง 1 เดือน)
          </h2>
          <div className="glass-panel">
            {absenceStats.length === 0 ? (
              <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>ไม่มีข้อมูลการขาดเรียนใน 1 เดือนที่ผ่านมา</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {absenceStats.map(room => (
                  <div key={room.roomName} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{room.roomName}</h3>
                      <span style={{ color: 'var(--danger)', fontWeight: 600 }}>ขาดเรียนรวม {room.absencesCount} ครั้ง</span>
                    </div>
                    
                    {Object.keys(room.absentStudents).length === 0 ? (
                      <p style={{ fontSize: '0.9rem', color: 'var(--success)' }}>ไม่มีนักเรียนขาดเรียนในห้องนี้</p>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' }}>
                        {Object.values(room.absentStudents)
                          .sort((a, b) => b.count - a.count)
                          .map((student, idx) => (
                            <div key={idx} style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              padding: '0.5rem 0.75rem', 
                              backgroundColor: 'var(--surface-color)', 
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--border-color)',
                              fontSize: '0.9rem'
                            }}>
                              <span>{student.name}</span>
                              <span style={{ fontWeight: 600, color: 'var(--danger)' }}>{student.count} ครั้ง</span>
                            </div>
                        ))}
                      </div>
                    )}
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
