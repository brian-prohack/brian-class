"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LeaveCancelButton({ leaveId }: { leaveId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCancel = async () => {
    if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการยกเลิกการลานี้?')) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/leave/${leaveId}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      } else {
        alert("เกิดข้อผิดพลาดในการยกเลิก");
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการยกเลิก");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      className="btn btn-secondary" 
      style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
      onClick={handleCancel}
      disabled={loading}
    >
      {loading ? "กำลังยกเลิก..." : "ยกเลิกวันลา"}
    </button>
  );
}
