"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, X } from "lucide-react";
import Link from "next/link";
import styles from "../../../teacher/assignments/page.module.css";

export default function NewLeaveRequest() {
  const [leaveType, setLeaveType] = useState("PERSONAL");
  const [reason, setReason] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leaveType, reason, startDate, endDate })
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/student/leave/${data.id}`);
        router.refresh();
      } else {
        alert("เกิดข้อผิดพลาด");
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem' }}>ยื่นใบลา</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>ประเภทการลา</label>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input 
                  type="radio" 
                  name="leaveType" 
                  value="PERSONAL" 
                  checked={leaveType === "PERSONAL"} 
                  onChange={() => setLeaveType("PERSONAL")}
                  style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary)' }}
                />
                <span style={{ fontSize: '1.1rem' }}>ลากิจ</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input 
                  type="radio" 
                  name="leaveType" 
                  value="SICK" 
                  checked={leaveType === "SICK"} 
                  onChange={() => setLeaveType("SICK")}
                  style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary)' }}
                />
                <span style={{ fontSize: '1.1rem' }}>ลาป่วย</span>
              </label>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>เหตุผลการลา</label>
            <input 
              type="text" 
              value={reason} 
              onChange={e => setReason(e.target.value)}
              placeholder={leaveType === "PERSONAL" ? "เช่น ไปทำธุระครอบครัว, ติดต่อราชการ" : "เช่น เป็นไข้หวัด, ปวดท้อง"}
              required
              className="input-field"
              style={{ width: '100%' }}
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>ตั้งแต่วันที่</label>
              <input 
                type="date" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)}
                required
                className="input-field"
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>ถึงวันที่</label>
              <input 
                type="date" 
                value={endDate} 
                onChange={e => setEndDate(e.target.value)}
                required
                className="input-field"
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Link href="/student/leave" className="btn btn-secondary" style={{ display: 'inline-flex', gap: '0.5rem' }}>
              <X size={18} /> ยกเลิก
            </Link>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ display: 'inline-flex', gap: '0.5rem' }}>
              <Save size={18} /> {loading ? "กำลังบันทึก..." : "ยื่นเรื่องลา"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
