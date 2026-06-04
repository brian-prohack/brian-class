"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import styles from "../app/teacher/assignments/page.module.css"; // Reuse table styles

type Submission = {
  id: string;
  userId: string;
  status: string;
  score: number | null;
  feedback: string | null;
  userName: string;
  userUsername: string;
  attachmentUrl?: string | null;
};

export default function GradingForm({ submissions, maxScore }: { submissions: Submission[], maxScore: number }) {
  const router = useRouter();
  
  // Local state to track edits before saving
  const [edits, setEdits] = useState<Record<string, { score: string, feedback: string }>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSubmissions = submissions.filter(sub => 
    sub.userName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    sub.userUsername.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (id: string, field: 'score' | 'feedback', value: string) => {
    setEdits(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        score: prev[id]?.score !== undefined ? prev[id].score : (submissions.find(s => s.id === id)?.score?.toString() || ""),
        feedback: prev[id]?.feedback !== undefined ? prev[id].feedback : (submissions.find(s => s.id === id)?.feedback || ""),
        [field]: value
      }
    }));
  };

  const handleSave = async (id: string) => {
    setSaving(id);
    const editData = edits[id];
    
    if (!editData) {
      setSaving(null);
      return;
    }

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          submissionId: id, 
          score: editData.score === "" ? null : Number(editData.score),
          feedback: editData.feedback 
        }),
      });

      if (res.ok) {
        // Clear edit state for this row so it falls back to prop values on refresh
        const newEdits = {...edits};
        delete newEdits[id];
        setEdits(newEdits);
        
        router.refresh();
      } else {
        alert("เกิดข้อผิดพลาดในการบันทึก");
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาด");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1rem', position: 'relative', maxWidth: '350px' }}>
        <input
          type="text"
          placeholder="ค้นหาชื่อ หรือ รหัสนักเรียน..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '0.75rem 1rem 0.75rem 2.5rem',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--surface)',
            color: 'var(--text-main)'
          }}
        />
        <Search 
          size={18} 
          style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} 
        />
      </div>
      
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr>
              <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>รหัสนักเรียน</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>ชื่อ-นามสกุล</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>สถานะ</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', width: '150px' }}>คะแนน</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>คำติชม</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>ไฟล์แนบ</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubmissions.map((sub) => {
            const currentEdit = edits[sub.id];
            const displayScore = currentEdit?.score !== undefined ? currentEdit.score : (sub.score !== null ? sub.score.toString() : "");
            const displayFeedback = currentEdit?.feedback !== undefined ? currentEdit.feedback : (sub.feedback || "");
            const isEdited = currentEdit !== undefined;

            return (
              <tr key={sub.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '1rem' }}>{sub.userUsername}</td>
                <td style={{ padding: '1rem' }}>{sub.userName}</td>
                <td style={{ padding: '1rem' }}>
                  {sub.status === "SUBMITTED" || sub.score !== null ? (
                    <span style={{ color: 'var(--success)', fontWeight: 600 }}>ตรวจแล้ว</span>
                  ) : (
                    <span style={{ color: 'var(--warning)', fontWeight: 600 }}>ค้างส่ง</span>
                  )}
                </td>
                <td style={{ padding: '1rem' }}>
                  <input 
                    type="number"
                    min="0"
                    max={maxScore}
                    value={displayScore}
                    onChange={(e) => handleEdit(sub.id, 'score', e.target.value)}
                    style={{ 
                      width: '80px', 
                      padding: '0.5rem', 
                      border: '1px solid var(--border-color)', 
                      borderRadius: '4px',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text-main)'
                    }}
                  />
                  <span style={{ marginLeft: '0.5rem', color: 'var(--text-muted)' }}>/ {maxScore}</span>
                </td>
                <td style={{ padding: '1rem' }}>
                  <input 
                    type="text"
                    value={displayFeedback}
                    onChange={(e) => handleEdit(sub.id, 'feedback', e.target.value)}
                    placeholder="พิมพ์คำติชม..."
                    style={{ 
                      width: '100%', 
                      padding: '0.5rem', 
                      border: '1px solid var(--border-color)', 
                      borderRadius: '4px',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text-main)'
                    }}
                  />
                </td>
                <td style={{ padding: '1rem' }}>
                  {sub.attachmentUrl ? (
                    <a href={sub.attachmentUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline', fontSize: '0.875rem' }}>
                      ดูไฟล์
                    </a>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>ไม่มีไฟล์</span>
                  )}
                </td>
                <td style={{ padding: '1rem' }}>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleSave(sub.id)}
                    disabled={saving === sub.id || !isEdited}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', opacity: (!isEdited && saving !== sub.id) ? 0.5 : 1 }}
                  >
                    {saving === sub.id ? "กำลังบันทึก..." : "บันทึก"}
                  </button>
                </td>
              </tr>
            );
          })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
