"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DeleteStudentButton({ studentId, studentName }: { studentId: string, studentName: string }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (confirm(`คุณต้องการลบข้อมูลนักเรียน "${studentName}" ใช่หรือไม่?\n\n* ข้อมูลการเช็คชื่อ ส่งงาน และการลาของนักเรียนคนนี้จะถูกลบทั้งหมดและไม่สามารถกู้คืนได้`)) {
      setIsDeleting(true);
      try {
        const res = await fetch(`/api/students/${studentId}`, {
          method: "DELETE",
        });

        if (res.ok) {
          alert("ลบข้อมูลนักเรียนเรียบร้อยแล้ว");
          router.refresh();
        } else {
          alert("เกิดข้อผิดพลาดในการลบข้อมูล");
        }
      } catch (err) {
        console.error(err);
        alert("เกิดข้อผิดพลาดในการลบข้อมูล");
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="btn btn-outline"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.25rem",
        color: "var(--danger)",
        borderColor: "var(--danger)",
        padding: "0.25rem 0.5rem",
        fontSize: "0.85rem",
      }}
      title="ลบข้อมูลนักเรียน"
    >
      <Trash2 size={14} />
      {isDeleting ? "กำลังลบ..." : "ลบ"}
    </button>
  );
}
