"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ResetPasswordButton({ studentId, studentName }: { studentId: string, studentName: string }) {
  const [isResetting, setIsResetting] = useState(false);
  const router = useRouter();

  const handleReset = async () => {
    if (!confirm(`คุณแน่ใจหรือไม่ว่าต้องการรีเซ็ตรหัสผ่านของ ${studentName}?\n(รหัสผ่านใหม่จะถูกตั้งเป็น "รหัสนักเรียน")`)) {
      return;
    }

    setIsResetting(true);
    try {
      const res = await fetch(`/api/students/${studentId}/reset-password`, {
        method: 'POST'
      });
      
      if (res.ok) {
        alert('รีเซ็ตรหัสผ่านสำเร็จ รหัสผ่านใหม่คือ รหัสนักเรียนของนักเรียนครับ');
        router.refresh();
      } else {
        alert('เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน');
      }
    } catch (err) {
      alert('ไม่สามารถติดต่อเซิร์ฟเวอร์ได้');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <button 
      onClick={handleReset} 
      disabled={isResetting}
      className="btn btn-outline"
      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem', display: 'flex', gap: '0.25rem', alignItems: 'center' }}
      title="รีเซ็ตรหัสผ่านให้เป็นรหัสนักเรียน"
    >
      <KeyRound size={14} />
      {isResetting ? 'กำลังรีเซ็ต...' : 'รีเซ็ตรหัสผ่าน'}
    </button>
  );
}
