import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import styles from "../../teacher/dashboard/page.module.css";
import StudentScannerWrapper from "@/components/StudentScannerWrapper";

export default async function StudentScanPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>สแกนเช็คชื่อเข้าเรียน</h1>
      </header>

      <div className="glass-panel">
        <StudentScannerWrapper />
      </div>
    </div>
  );
}
