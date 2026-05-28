"use client";

import { useState } from "react";
import { User, Trash2 } from "lucide-react";
import ResetPasswordButton from "@/components/ResetPasswordButton";
import DeleteStudentButton from "@/components/DeleteStudentButton";
import { useRouter } from "next/navigation";
import styles from "../app/teacher/students/page.module.css";

export default function StudentTable({ students, classrooms = [] }: { students: any[], classrooms?: any[] }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedClassroomId, setSelectedClassroomId] = useState<string>("all");
  const router = useRouter();

  const filteredStudents = selectedClassroomId === "all" 
    ? students 
    : students.filter(s => s.classroomId === selectedClassroomId);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(students.map(s => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    
    if (confirm(`คุณต้องการลบข้อมูลนักเรียนที่เลือกจำนวน ${selectedIds.length} รายการใช่หรือไม่?\n\n* ข้อมูลการเช็คชื่อ ส่งงาน และการลาของนักเรียนเหล่านี้จะถูกลบทั้งหมดและไม่สามารถกู้คืนได้`)) {
      setIsDeleting(true);
      try {
        const res = await fetch(`/api/students/bulk-delete`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ ids: selectedIds })
        });

        if (res.ok) {
          alert(`ลบข้อมูลเรียบร้อยแล้ว`);
          setSelectedIds([]);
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

  const handleClassroomChange = async (studentId: string, newClassroomId: string) => {
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classroomId: newClassroomId || null })
      });
      if (res.ok) {
        router.refresh();
      } else {
        alert("เกิดข้อผิดพลาดในการเปลี่ยนห้องเรียน");
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการเปลี่ยนห้องเรียน");
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label style={{ fontWeight: 'bold' }}>กรองตามห้องเรียน:</label>
          <select 
            value={selectedClassroomId}
            onChange={(e) => setSelectedClassroomId(e.target.value)}
            className="input-field"
            style={{ width: '250px' }}
          >
            <option value="all">ทั้งหมด ทุกห้องเรียน</option>
            {classrooms.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>เลือกไว้ {selectedIds.length} รายการ</span>
          <button 
            onClick={handleBulkDelete} 
            disabled={isDeleting}
            className="btn btn-outline"
            style={{ color: 'var(--danger)', borderColor: 'var(--danger)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Trash2 size={16} />
            {isDeleting ? "กำลังลบ..." : "ลบที่เลือกทั้งหมด"}
          </button>
        </div>
      )}

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th} style={{ width: '40px', textAlign: 'center' }}>
                <input 
                  type="checkbox" 
                  checked={filteredStudents.length > 0 && selectedIds.length === filteredStudents.length}
                  onChange={handleSelectAll}
                  style={{ cursor: 'pointer' }}
                />
              </th>
              <th className={styles.th} style={{ width: '60px', textAlign: 'center' }}>รูปภาพ</th>
              <th className={styles.th}>รหัสนักเรียน (Username)</th>
              <th className={styles.th}>ชื่อ-นามสกุล</th>
              <th className={styles.th}>ห้องเรียน</th>
              <th className={styles.th}>รหัส QR Code</th>
              <th className={styles.th}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.td} style={{ textAlign: 'center', padding: '3rem' }}>
                  ไม่พบข้อมูลนักเรียน
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.id} className={styles.tr}>
                  <td className={styles.td} style={{ textAlign: 'center' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedIds.includes(student.id)}
                      onChange={() => handleSelect(student.id)}
                      style={{ cursor: 'pointer' }}
                    />
                  </td>
                  <td className={styles.td} style={{ textAlign: 'center' }}>
                    {student.profilePicture ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img 
                        src={student.profilePicture} 
                        alt={student.name} 
                        style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        <User size={20} />
                      </div>
                    )}
                  </td>
                  <td className={styles.td}>{student.username}</td>
                  <td className={styles.td}>{student.name}</td>
                  <td className={styles.td}>
                    <select
                      value={student.classroomId || ""}
                      onChange={(e) => handleClassroomChange(student.id, e.target.value)}
                      className="input-field"
                      style={{ padding: '0.2rem', minWidth: '120px' }}
                    >
                      <option value="">- ไม่มีห้อง -</option>
                      {classrooms.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className={styles.td}>
                    {student.qrCode ? (
                      <span className={styles.qrCodeBadge}>{student.qrCode}</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>ยังไม่มี QR Code</span>
                    )}
                  </td>
                  <td className={styles.td}>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <ResetPasswordButton studentId={student.id} studentName={student.name} />
                      <DeleteStudentButton studentId={student.id} studentName={student.name} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
