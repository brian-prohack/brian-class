"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../app/teacher/assignments/page.module.css";

type Classroom = {
  id: string;
  name: string;
};

export default function CreateAssignmentForm({ classrooms }: { classrooms: Classroom[] }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [roomAssignments, setRoomAssignments] = useState<Record<string, { selected: boolean, dueDate: string }>>({});
  
  const [maxScore, setMaxScore] = useState("10");
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleRoomToggle = (classroomId: string) => {
    setRoomAssignments(prev => ({
      ...prev,
      [classroomId]: {
        selected: !prev[classroomId]?.selected,
        dueDate: prev[classroomId]?.dueDate || ""
      }
    }));
  };

  const handleDateChange = (classroomId: string, date: string) => {
    setRoomAssignments(prev => ({
      ...prev,
      [classroomId]: {
        ...prev[classroomId],
        dueDate: date
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if at least one room is selected
    const selectedRooms = Object.entries(roomAssignments)
      .filter(([_, data]) => data.selected)
      .map(([id, data]) => ({ classroomId: id, dueDate: data.dueDate }));

    if (selectedRooms.length === 0) {
      alert("กรุณาเลือกห้องเรียนอย่างน้อย 1 ห้อง");
      return;
    }
    
    // Validate that all selected rooms have a due date
    if (selectedRooms.some(r => !r.dueDate)) {
      alert("กรุณากำหนดวันส่งสำหรับทุกห้องเรียนที่เลือก");
      return;
    }

    setIsSubmitting(true);

    try {
      let attachmentUrl = null;
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const { url } = await uploadRes.json();
          attachmentUrl = url;
        }
      }

      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title, 
          description, 
          maxScore, 
          attachmentUrl,
          assignments: selectedRooms
        }),
      });

      if (res.ok) {
        setTitle("");
        setDescription("");
        setMaxScore("10");
        setFile(null);
        setRoomAssignments({});
        router.refresh();
      } else {
        alert("เกิดข้อผิดพลาดในการสร้างงาน");
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาด");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGroup}>
        <label className={styles.label}>ชื่องาน</label>
        <input 
          type="text" 
          required 
          className={styles.input} 
          value={title} 
          onChange={e => setTitle(e.target.value)} 
          placeholder="เช่น แบบฝึกหัดบทที่ 1"
        />
      </div>
      <div className={styles.formGroup}>
        <label className={styles.label}>รายละเอียด (ตัวเลือก)</label>
        <textarea 
          className={styles.input} 
          rows={3}
          value={description} 
          onChange={e => setDescription(e.target.value)}
          placeholder="รายละเอียดเพิ่มเติม..."
        />
      </div>
      <div className={styles.formGroup}>
        <label className={styles.label}>แนบไฟล์เอกสาร (ตัวเลือก)</label>
        <input 
          type="file" 
          className={styles.input} 
          onChange={e => setFile(e.target.files?.[0] || null)} 
        />
      </div>
      
      <div className={styles.formGroup}>
        <label className={styles.label}>เลือกห้องเรียนและกำหนดวันส่ง</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
          {classrooms.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>ยังไม่มีห้องเรียนในระบบ</div>
          ) : (
            classrooms.map(room => (
              <div key={room.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={roomAssignments[room.id]?.selected || false}
                    onChange={() => handleRoomToggle(room.id)}
                    style={{ width: '1.25rem', height: '1.25rem' }}
                  />
                  <span>{room.name}</span>
                </label>
                
                {roomAssignments[room.id]?.selected && (
                  <input 
                    type="datetime-local" 
                    required 
                    className={styles.input} 
                    style={{ width: 'auto', padding: '0.25rem 0.5rem' }}
                    value={roomAssignments[room.id]?.dueDate || ""} 
                    onChange={e => handleDateChange(room.id, e.target.value)} 
                  />
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>คะแนนเต็ม</label>
        <input 
          type="number" 
          required 
          min="1"
          className={styles.input} 
          value={maxScore} 
          onChange={e => setMaxScore(e.target.value)} 
        />
      </div>
      <button 
        type="submit" 
        className="btn btn-primary" 
        style={{ width: '100%', marginTop: '1rem' }}
        disabled={isSubmitting}
      >
        {isSubmitting ? "กำลังสร้าง..." : "มอบหมายงาน"}
      </button>
    </form>
  );
}
