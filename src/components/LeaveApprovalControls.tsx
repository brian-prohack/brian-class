"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle } from "lucide-react";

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

  return (
    <div style={{ display: 'flex', gap: '1rem' }}>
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
        >
          รีเซ็ตสถานะ
        </button>
      )}
    </div>
  );
}
