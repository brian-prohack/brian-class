"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import styles from "../teacher/layout.module.css"; // Reuse teacher layout styles
import { 
  LayoutDashboard, 
  FileText, 
  LogOut,
  GraduationCap,
  Camera,
  MessageSquare
} from "lucide-react";
import ForceChangePassword from "@/components/ForceChangePassword";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navItems = [
    { name: "แดชบอร์ด", href: "/student/dashboard", icon: <LayoutDashboard size={24} /> },
    { name: "สแกนเช็คชื่อ", href: "/student/scan", icon: <Camera size={24} /> },
    { name: "งานของฉัน", href: "/student/assignments", icon: <FileText size={24} /> },
    { name: "ลากิจ/ลาป่วย", href: "/student/leave", icon: <MessageSquare size={24} /> },
  ];

  if (session?.user?.mustChangePassword) {
    return <ForceChangePassword />;
  }

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <GraduationCap size={28} />
          <span>StudentPortal</span>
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
          <div className={styles.avatar}>
            {session?.user?.name?.[0] || "S"}
          </div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>{session?.user?.name || "นักเรียน"}</div>
            <div className={styles.userRole}>Student Account</div>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
