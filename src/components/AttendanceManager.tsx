"use client";

import { useState, useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { useRouter } from "next/navigation";
import styles from "../app/teacher/attendance/page.module.css";
import { Camera, RefreshCw, QrCode } from "lucide-react";
import DynamicQRDisplay from "./DynamicQRDisplay";

type Student = {
  id: string;
  username: string;
  name: string;
  qrCode: string | null;
  classroom?: { id: string; name: string } | null;
};

type AttendanceRecord = {
  id: string;
  userId: string;
  status: string;
  date: string;
};

export default function AttendanceManager({ 
  students, 
  todayAttendance,
  targetDateStr
}: { 
  students: Student[], 
  todayAttendance: AttendanceRecord[],
  targetDateStr: string
}) {
  const [mode, setMode] = useState<"DISPLAY" | "SCAN">("DISPLAY");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("ALL");
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const router = useRouter();

  // Extract unique rooms for the dropdown
  const rooms = Array.from(
    new Map(
      students
        .filter((s) => s.classroom)
        .map((s) => [s.classroom!.id, s.classroom!])
    ).values()
  );

  const filteredStudents = students.filter(s => {
    if (selectedRoomId === "ALL") return true;
    if (selectedRoomId === "NONE") return !s.classroom;
    return s.classroom?.id === selectedRoomId;
  });

  // Initialize Scanner when opened in SCAN mode
  useEffect(() => {
    if (mode === "SCAN" && scannerOpen) {
      if (!scannerRef.current) {
        scannerRef.current = new Html5QrcodeScanner(
          "qr-reader",
          { fps: 10, qrbox: { width: 250, height: 250 } },
          false
        );
        scannerRef.current.render(onScanSuccess, onScanFailure);
      }
    } else {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
        scannerRef.current = null;
      }
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(e => console.error(e));
        scannerRef.current = null;
      }
    };
  }, [scannerOpen, mode]);

  const onScanSuccess = async (decodedText: string) => {
    // Prevent double scanning within 3 seconds
    if (lastScanned === decodedText) return;
    setLastScanned(decodedText);
    
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrCode: decodedText, status: "PRESENT", dateStr: targetDateStr }),
      });
      
      const data = await res.json();
      if (res.ok) {
        alert("เช็คชื่อสำเร็จ: " + decodedText);
        router.refresh(); // reload the server data
      } else {
        alert("ไม่พบรหัส QR Code นี้ในระบบ");
      }
    } catch (e) {
      alert("เกิดข้อผิดพลาด");
    }

    setTimeout(() => {
      setLastScanned(null);
    }, 3000);
  };

  const onScanFailure = (error: any) => {
    // Ignore scan failures (happens every frame when no QR is in view)
  };

  const handleManualCheckIn = async (userId: string, status: string) => {
    try {
      await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status, dateStr: targetDateStr }),
      });
      router.refresh();
    } catch (e) {
      alert("เกิดข้อผิดพลาด");
    }
  };

  const getStatus = (userId: string) => {
    const record = todayAttendance.find(a => a.userId === userId);
    return record?.status || "NONE";
  };

  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div>
      <div className="glass-panel" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <label style={{ fontWeight: 600, color: 'var(--text-main)' }}>เลือกวันที่เช็คชื่อ: </label>
        <input 
          type="date" 
          value={targetDateStr}
          onChange={(e) => {
            router.push(`?date=${e.target.value}`);
          }}
          className="input-field"
          style={{ width: 'auto', display: 'inline-block' }}
        />
        <label style={{ fontWeight: 600, color: 'var(--text-main)', marginLeft: '0.5rem' }}>เลือกห้อง: </label>
        <select
          className="input-field"
          style={{ width: 'auto', display: 'inline-block' }}
          value={selectedRoomId}
          onChange={(e) => setSelectedRoomId(e.target.value)}
        >
          <option value="ALL">ทุกห้อง</option>
          {rooms.map(room => (
            <option key={room.id} value={room.id}>{room.name}</option>
          ))}
          <option value="NONE">ไม่มีห้อง</option>
        </select>
        {currentTime && (
          <div style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--primary)', backgroundColor: 'var(--surface)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)' }}>
            เวลาปัจจุบัน (ไทย): {currentTime.toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok' })} น.
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button 
          className={`btn ${mode === "DISPLAY" ? "btn-primary" : ""}`}
          style={{ backgroundColor: mode !== "DISPLAY" ? 'var(--surface)' : undefined, color: mode !== "DISPLAY" ? 'var(--text-main)' : undefined }}
          onClick={() => { setMode("DISPLAY"); setScannerOpen(false); }}
        >
          <QrCode size={18} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }}/>
          เปิด QR Code ให้นักเรียนสแกน
        </button>
        <button 
          className={`btn ${mode === "SCAN" ? "btn-primary" : ""}`}
          style={{ backgroundColor: mode !== "SCAN" ? 'var(--surface)' : undefined, color: mode !== "SCAN" ? 'var(--text-main)' : undefined }}
          onClick={() => { setMode("SCAN"); }}
        >
          <Camera size={18} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }}/>
          ครูสแกนนักเรียนเอง
        </button>
      </div>

      {mode === "DISPLAY" && (
        <div className="glass-panel" style={{ marginBottom: '2rem' }}>
          <DynamicQRDisplay />
        </div>
      )}

      {mode === "SCAN" && (
        <div className={styles.scannerSection}>
          <div className={styles.scannerControls}>
            <button 
              className="btn btn-primary" 
              onClick={() => setScannerOpen(!scannerOpen)}
              style={{ display: 'inline-flex', gap: '0.5rem' }}
            >
              <Camera size={20} />
              {scannerOpen ? "ปิดกล้องสแกน" : "เปิดกล้องสแกน QR Code"}
            </button>
          </div>
          
          {scannerOpen && (
            <div id="qr-reader" className={styles.scannerContainer}></div>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
        {filteredStudents.map((student) => {
          const status = getStatus(student.id);
          
          return (
            <div key={student.id} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{student.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    รหัส: {student.username}
                    {student.classroom ? ` • ${student.classroom.name}` : ''}
                  </p>
                </div>
                <div style={{ 
                  width: '40px', height: '40px', 
                  borderRadius: '50%', 
                  backgroundColor: 'var(--border-color)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 'bold', color: 'var(--text-muted)'
                }}>
                  {student.name.charAt(0)}
                </div>
              </div>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: 'auto' }}>
                <button 
                  onClick={() => handleManualCheckIn(student.id, "PRESENT")}
                  style={{
                    flex: '1 1 calc(33% - 0.5rem)',
                    padding: '0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 500,
                    border: '1px solid',
                    borderColor: status === "PRESENT" ? 'var(--success)' : 'var(--border-color)',
                    backgroundColor: status === "PRESENT" ? 'rgba(16, 185, 129, 0.1)' : 'var(--surface)',
                    color: status === "PRESENT" ? 'var(--success)' : 'var(--text-main)',
                    transition: 'all 0.2s'
                  }}
                >
                  มาเรียน
                </button>
                <button 
                  onClick={() => handleManualCheckIn(student.id, "LATE")}
                  style={{
                    flex: '1 1 calc(33% - 0.5rem)',
                    padding: '0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 500,
                    border: '1px solid',
                    borderColor: status === "LATE" ? 'var(--warning)' : 'var(--border-color)',
                    backgroundColor: status === "LATE" ? 'rgba(245, 158, 11, 0.1)' : 'var(--surface)',
                    color: status === "LATE" ? 'var(--warning)' : 'var(--text-main)',
                    transition: 'all 0.2s'
                  }}
                >
                  สาย
                </button>
                <button 
                  onClick={() => handleManualCheckIn(student.id, "ABSENT")}
                  style={{
                    flex: '1 1 calc(33% - 0.5rem)',
                    padding: '0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 500,
                    border: '1px solid',
                    borderColor: status === "ABSENT" ? 'var(--danger)' : 'var(--border-color)',
                    backgroundColor: status === "ABSENT" ? 'rgba(239, 68, 68, 0.1)' : 'var(--surface)',
                    color: status === "ABSENT" ? 'var(--danger)' : 'var(--text-main)',
                    transition: 'all 0.2s'
                  }}
                >
                  ขาด
                </button>
                <button 
                  onClick={() => handleManualCheckIn(student.id, "SICK")}
                  style={{
                    flex: '1 1 calc(50% - 0.5rem)',
                    padding: '0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 500,
                    border: '1px solid',
                    borderColor: status === "SICK" ? 'var(--primary)' : 'var(--border-color)',
                    backgroundColor: status === "SICK" ? 'rgba(79, 70, 229, 0.1)' : 'var(--surface)',
                    color: status === "SICK" ? 'var(--primary)' : 'var(--text-main)',
                    transition: 'all 0.2s'
                  }}
                >
                  ป่วย
                </button>
                <button 
                  onClick={() => handleManualCheckIn(student.id, "LEAVE")}
                  style={{
                    flex: '1 1 calc(50% - 0.5rem)',
                    padding: '0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 500,
                    border: '1px solid',
                    borderColor: status === "LEAVE" ? '#8B5CF6' : 'var(--border-color)',
                    backgroundColor: status === "LEAVE" ? 'rgba(139, 92, 246, 0.1)' : 'var(--surface)',
                    color: status === "LEAVE" ? '#8B5CF6' : 'var(--text-main)',
                    transition: 'all 0.2s'
                  }}
                >
                  ลากิจ
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
