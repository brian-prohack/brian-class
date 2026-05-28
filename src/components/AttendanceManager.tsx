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

      <div className="glass-panel">
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>รหัสนักเรียน</th>
                <th className={styles.th}>ชื่อ-นามสกุล</th>
                <th className={styles.th}>สถานะ (วันนี้)</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const status = getStatus(student.id);
                return (
                  <tr key={student.id} className={styles.tr}>
                    <td className={styles.td}>{student.username}</td>
                    <td className={styles.td}>{student.name} {student.classroom ? `(${student.classroom.name})` : ''}</td>
                    <td className={styles.td}>
                      <select 
                        className={styles.statusSelect}
                        value={status}
                        onChange={(e) => handleManualCheckIn(student.id, e.target.value)}
                        style={{
                          backgroundColor: status === "PRESENT" ? 'rgba(16, 185, 129, 0.1)' : 
                                           status === "ABSENT" ? 'rgba(239, 68, 68, 0.1)' : 
                                           status === "LATE" ? 'rgba(245, 158, 11, 0.1)' : 'var(--surface)'
                        }}
                      >
                        <option value="NONE">-- ยังไม่ได้เช็ค --</option>
                        <option value="PRESENT">มาเรียน (Present)</option>
                        <option value="LATE">สาย (Late)</option>
                        <option value="ABSENT">ขาด (Absent)</option>
                        <option value="SICK">ป่วย (Sick)</option>
                        <option value="LEAVE">ลากิจ (Leave)</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
