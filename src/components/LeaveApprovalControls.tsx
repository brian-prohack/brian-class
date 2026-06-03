"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, Trash2 } from "lucide-react";

export default function LeaveApprovalControls({ leaveId, initialStatus }: { leaveId: string, initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleUpdate = async (newStatus: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leave/${leaveId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setStatus(newStatus);
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("คุณแน่ใจหรือไม่ว่าต้องการลบประวัติการลานี้แบบถาวร? การกระทำนี้ไม่สามารถยกเลิกได้")) {
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch(`/api/leave/${leaveId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        alert("ลบประวัติการลาสำเร็จ");
        router.push("/teacher/leave");
        router.refresh();
      } else {
        alert("เกิดข้อผิดพลาดในการลบประวัติ");
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการลบประวัติ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
      {status !== 'CANCELED' && (
        <>
          {status !== 'APPROVED' && (
            <button 
              className="btn" 
              onClick={() => handleUpdate("APPROVED")}
              disabled={loading}
              style={{ backgroundColor: 'var(--success)', color: 'white', display: 'flex', gap: '0.5rem' }}
            >
              <CheckCircle size={18} /> อนุมัติ
            </button>
          )}
          {status !== 'REJECTED' && (
            <button 
              className="btn" 
              onClick={() => handleUpdate("REJECTED")}
              disabled={loading}
              style={{ backgroundColor: 'var(--danger)', color: 'white', display: 'flex', gap: '0.5rem' }}
            >
              <XCircle size={18} /> ไม่อนุมัติ
            </button>
          )}
          {status !== 'PENDING' && (
            <button 
              className="btn btn-secondary" 
              onClick={() => handleUpdate("PENDING")}
              disabled={loading}
              style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--surface)' }}
            >
              รีเซ็ตสถานะ
            </button>
          )}
        </>
      )}
      <button 
        className="btn" 
        onClick={handleDelete}
        disabled={loading}
        style={{ backgroundColor: 'transparent', color: 'var(--danger)', border: '1px solid var(--danger)', display: 'flex', gap: '0.5rem' }}
        title="ลบประวัติการลาถาวร"
      >
        <Trash2 size={18} /> ลบประวัติ
      </button>
    </div>
  );
}
