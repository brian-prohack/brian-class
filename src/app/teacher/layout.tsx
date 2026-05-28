"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import styles from "./layout.module.css";
import { 
  LayoutDashboard, 
  Users, 
  QrCode, 
  FileText, 
  BarChart, 
  LogOut,
  GraduationCap,
  MessageSquare,
  Settings
} from "lucide-react";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navItems = [
    { name: "แดชบอร์ด", href: "/teacher/dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "จัดการห้องเรียน", href: "/teacher/classrooms", icon: <Users size={20} /> },
    { name: "จัดการนักเรียน", href: "/teacher/students", icon: <Users size={20} /> },
    { name: "ระบบเช็คชื่อ", href: "/teacher/attendance", icon: <QrCode size={20} /> },
    { name: "จัดการงาน", href: "/teacher/assignments", icon: <FileText size={20} /> },
    { name: "คำร้องลา", href: "/teacher/leave", icon: <MessageSquare size={20} /> },
    { name: "รายงาน", href: "/teacher/reports", icon: <BarChart size={20} /> },
    { name: "ตั้งค่าระบบ", href: "/teacher/settings", icon: <Settings size={20} /> },
  ];

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <GraduationCap size={28} />
          <span>EduManage</span>
        </div>
        
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className={`${styles.navItem} ${pathname === item.href ? styles.navItemActive : ''}`}
            >
              {item.icon}
              {item.name}
            </Link>
          ))}
          
          <button 
            onClick={() => signOut({ callbackUrl: '/login' })}
            className={`${styles.navItem} ${styles.logoutNavBtn}`}
          >
            <LogOut size={20} />
            <span className={styles.logoutText}>ออกจากระบบ</span>
          </button>
        </nav>

        <div className={styles.userProfile}>
          {session?.user?.profilePicture ? (
            <img src={session.user.profilePicture} alt="Profile" className={styles.avatar} style={{ objectFit: 'cover' }} />
          ) : (
            <div className={styles.avatar}>
              {session?.user?.name?.[0] || "T"}
            </div>
          )}
          <div className={styles.userInfo}>
            <div className={styles.userName}>{session?.user?.name || "ครูผู้สอน"}</div>
            <div className={styles.userRole}>Teacher Account</div>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
