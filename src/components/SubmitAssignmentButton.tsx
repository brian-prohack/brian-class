"use client";

import { useState } from "react";
import { Upload, CheckCircle, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SubmitAssignmentButton({ submissionId, currentAttachment }: { submissionId: string, currentAttachment?: string | null }) {
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResubmit, setShowResubmit] = useState(false);
  const router = useRouter();

  const handleSubmit = async () => {
    if (!file) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      // 1. Upload file
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) throw new Error("Upload failed");
      const { url } = await uploadRes.json();

      // 2. Submit assignment
      const submitRes = await fetch(`/api/submissions/${submissionId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attachmentUrl: url })
      });

      if (!submitRes.ok) throw new Error("Submit failed");

      alert("ส่งงานเรียบร้อยแล้ว!");
      setFile(null);
      setShowResubmit(false);
      router.refresh();

    } catch (e) {
      alert("เกิดข้อผิดพลาดในการส่งงาน");
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (currentAttachment && !showResubmit) {
    return (
      <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.05)', borderRadius: 'var(--radius-md)' }}>
        <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 600 }}>ไฟล์งานที่คุณส่ง:</p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <a href={currentAttachment} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
            <CheckCircle size={16} color="var(--success)" /> ดูไฟล์ที่ส่งแล้ว
          </a>
          <button 
            onClick={() => setShowResubmit(true)}
            className="btn btn-secondary" 
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', padding: '0.5rem 1rem' }}
          >
            <RefreshCw size={16} /> ส่งงานใหม่ (แก้ไข)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginTop: '1rem', padding: '1rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
      <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 600 }}>
        {currentAttachment ? "ส่งงานใหม่ (อัปโหลดไฟล์/รูปภาพเพื่อแทนที่)" : "ส่งงาน (อัปโหลดไฟล์/รูปภาพ)"}
      </p>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <input 
          type="file" 
          onChange={e => setFile(e.target.files?.[0] || null)}
          style={{ fontSize: '0.875rem', maxWidth: '200px' }}
        />
        <button 
          onClick={handleSubmit} 
          disabled={!file || isSubmitting}
          className="btn btn-primary"
          style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Upload size={16} />
          {isSubmitting ? "กำลังส่ง..." : "ส่งงาน"}
        </button>
        {currentAttachment && showResubmit && (
          <button 
            onClick={() => setShowResubmit(false)}
            className="btn btn-secondary"
            style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
          >
            ยกเลิก
          </button>
        )}
      </div>
    </div>
  );
}
