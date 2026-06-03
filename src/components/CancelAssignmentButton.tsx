"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function CancelAssignmentButton({ assignmentId }: { assignmentId: string }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการยกเลิกงานนี้? ข้อมูลการส่งงานและคะแนนของนักเรียนจะถูกลบทั้งหมด")) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/assignments/${assignmentId}`, {
        method: "DELETE"
      });

      if (res.ok) {
        alert("ยกเลิกงานเรียบร้อยแล้ว");
        router.refresh();
      } else {
        const data = await res.json();
        alert(`เกิดข้อผิดพลาด: ${data.error || "ไม่สามารถยกเลิกงานได้"}`);
      }
    } catch (e) {
      alert("เกิดข้อผิดพลาด");
      console.error(e);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={isDeleting}
      className="btn btn-danger"
      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--danger)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', opacity: isDeleting ? 0.7 : 1 }}
    >
      <Trash2 size={16} />
      {isDeleting ? "กำลังลบ..." : "ยกเลิกงาน"}
    </button>
  );
}
