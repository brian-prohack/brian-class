"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import styles from "../teacher/layout.module.css";
import { 
  LayoutDashboard, 
  Users, 
  LogOut,
  ShieldAlert
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navItems = [
    { name: "จัดการผู้ใช้งาน", href: "/admin/dashboard", icon: <Users size={20} /> },
  ];

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <ShieldAlert size={28} />
          <span>AdminSystem</span>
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
              {session?.user?.name?.[0] || "A"}
            </div>
          )}
          <div className={styles.userInfo}>
            <div className={styles.userName}>{session?.user?.name || "ผู้ดูแลระบบ"}</div>
            <div className={styles.userRole}>Admin Account</div>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
