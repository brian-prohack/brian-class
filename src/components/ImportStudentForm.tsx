"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ImportStudentForm({ classrooms = [] }: { classrooms?: any[] }) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedClassroomId, setSelectedClassroomId] = useState<string>("");
  const router = useRouter();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedClassroomId) {
      alert("กรุณาเลือกห้องเรียนก่อนนำเข้าข้อมูล");
      e.target.value = '';
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const dataWithClassroom = results.data.map((row: any) => ({
            ...row,
            classroomId: selectedClassroomId
          }));

          const response = await fetch("/api/students/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dataWithClassroom),
          });
          
          if (response.ok) {
            const resData = await response.json();
            if (resData.imported > 0) {
              alert(`นำเข้าข้อมูลสำเร็จ ${resData.imported} รายการ`);
              router.refresh();
            } else {
              alert("ไม่พบข้อมูลที่นำเข้าได้ กรุณาตรวจสอบหัวคอลัมน์ในไฟล์ CSV (ต้องมี รหัสนักเรียน และ ชื่อ-นามสกุล)");
            }
          } else {
            alert("เกิดข้อผิดพลาดในการนำเข้าข้อมูล");
          }
        } catch (err) {
          console.error(err);
          alert("เกิดข้อผิดพลาดในการนำเข้าข้อมูล");
        } finally {
          setIsUploading(false);
          e.target.value = ''; // reset file input
        }
      }
    });
  };

  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteData, setPasteData] = useState("");

  const handlePasteSubmit = async () => {
    if (!pasteData.trim()) return;
    setIsUploading(true);
    
    // Parse tab-separated or comma-separated raw text
    Papa.parse(pasteData, {
      delimiter: "\t", // Excel default copy paste delimiter is tab
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          // If it's just raw rows without headers, let's map them
          // Assuming format: รหัสนักเรียน \t ชื่อ-นามสกุล \t รหัสผ่าน
          const rows = results.data as string[][];
          
          const formattedData = rows.map(row => ({
            id: row[0] ? String(row[0]).trim() : "",
            name: row[1] ? String(row[1]).trim() : "",
            password: row[2] ? String(row[2]).trim() : "",
            classroomId: selectedClassroomId
          })).filter(row => {
            if (!row.id || !row.name) return false;
            const skipIds = ['รหัสนักเรียน', 'เลขประจำตัว', 'รหัส', 'id', 'username'];
            return !skipIds.includes(row.id.toLowerCase());
          });

          const response = await fetch("/api/students/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formattedData),
          });
          
          if (response.ok) {
            const resData = await response.json();
            if (resData.imported > 0) {
              alert(`นำเข้าข้อมูลสำเร็จ ${resData.imported} รายการ`);
              setShowPasteModal(false);
              setPasteData("");
              router.refresh();
            } else {
              alert("ไม่พบข้อมูลที่นำเข้าได้ กรุณาตรวจสอบว่ามี รหัสนักเรียน และ ชื่อ-นามสกุล");
            }
          } else {
            alert("เกิดข้อผิดพลาดในการนำเข้าข้อมูล");
          }
        } catch (err) {
          console.error(err);
          alert("เกิดข้อผิดพลาดในการนำเข้าข้อมูล");
        } finally {
          setIsUploading(false);
        }
      }
    });
  };

  const downloadTemplate = () => {
    const csvContent = "รหัสนักเรียน,ชื่อ-นามสกุล,รหัสผ่าน\ns001,เด็กชาย เรียนดี,s001\ns002,เด็กหญิง ขยัน,123456";
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "student_template.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openPasteModal = () => {
    if (!selectedClassroomId) {
      alert("กรุณาเลือกห้องเรียนก่อนนำเข้าข้อมูล");
      return;
    }
    setShowPasteModal(true);
  };

  return (
    <>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <select 
          value={selectedClassroomId}
          onChange={(e) => setSelectedClassroomId(e.target.value)}
          className="input-field"
          style={{ width: '180px', padding: '0.5rem' }}
        >
          <option value="" disabled>-- เลือกห้องเรียน --</option>
          {classrooms.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        
        <button onClick={downloadTemplate} className="btn btn-outline" style={{ display: 'inline-flex', gap: '0.5rem' }}>
          ดาวน์โหลด Template
        </button>
        <label className={`btn btn-primary ${!selectedClassroomId ? 'opacity-50 cursor-not-allowed' : ''}`} style={{ cursor: selectedClassroomId ? 'pointer' : 'not-allowed', display: 'inline-flex', gap: '0.5rem' }}>
          <Upload size={18} />
          {isUploading ? "กำลังนำเข้า..." : "อัปโหลดไฟล์ (CSV)"}
          <input 
            type="file" 
            accept=".csv" 
            onChange={handleFileUpload} 
            style={{ display: 'none' }} 
            disabled={isUploading || !selectedClassroomId}
          />
        </label>
        <button 
          onClick={openPasteModal} 
          className="btn btn-primary" 
          style={{ display: 'inline-flex', gap: '0.5rem', backgroundColor: '#20bf6b', borderColor: '#20bf6b', opacity: selectedClassroomId ? 1 : 0.5, cursor: selectedClassroomId ? 'pointer' : 'not-allowed' }}
          disabled={!selectedClassroomId}
        >
          📋 วางข้อมูลจาก Excel
        </button>
      </div>

      {showPasteModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, 
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: 'var(--bg-card)', padding: '2rem', borderRadius: '1rem', 
            width: '100%', maxWidth: '600px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>วางข้อมูลจาก Excel</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
              คัดลอกข้อมูล (Copy) 3 คอลัมน์จาก Excel เรียงตามลำดับ: <b>รหัสนักเรียน | ชื่อ-นามสกุล | รหัสผ่าน (เว้นว่างได้)</b><br/>
              <i>*ไม่ต้องก๊อปปี้หัวตารางมา (หรือก๊อปมาก็ได้ ระบบจะพยายามตัดทิ้งให้)</i>
            </p>
            <textarea 
              value={pasteData}
              onChange={(e) => setPasteData(e.target.value)}
              placeholder="วางข้อมูล (Paste) ตรงนี้..."
              style={{
                width: '100%', height: '200px', padding: '1rem', 
                borderRadius: '0.5rem', border: '1px solid var(--border)',
                backgroundColor: 'var(--bg-main)', color: 'var(--text-main)',
                fontFamily: 'inherit', marginBottom: '1rem', resize: 'vertical'
              }}
            />
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setShowPasteModal(false)} 
                className="btn btn-outline"
                disabled={isUploading}
              >
                ยกเลิก
              </button>
              <button 
                onClick={handlePasteSubmit} 
                className="btn btn-primary"
                disabled={isUploading || !pasteData.trim()}
              >
                {isUploading ? "กำลังนำเข้า..." : "บันทึกข้อมูล"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
