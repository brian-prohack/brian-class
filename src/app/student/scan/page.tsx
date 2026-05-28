import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import styles from "../../teacher/dashboard/page.module.css";
import StudentScanner from "@/components/StudentScanner";

export default async function StudentScanPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>สแกนเช็คชื่อเข้าเรียน</h1>
        <p className={styles.subtitle}>เปิดกล้องและสแกน QR Code ที่หน้าจอของครู</p>
      </header>

      <div className="glass-panel">
        <StudentScanner />
      </div>
    </div>
  );
}
