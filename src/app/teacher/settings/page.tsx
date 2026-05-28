"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { KeyRound, Check, AlertCircle, User, Upload, Image as ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const router = useRouter();

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Profile state
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Line Notify state
  const [lineNotifyToken, setLineNotifyToken] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<{type: 'success' | 'error', message: string} | null>(null);

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      setUsername(session.user.username || "");
      setProfilePicture(session.user.profilePicture || "");
    }

    fetch("/api/settings")
      .then(res => res.json())
      .then(data => {
        if (data.settings?.lineNotifyToken) {
          setLineNotifyToken(data.settings.lineNotifyToken);
        }
      })
      .catch(console.error);
  }, [session]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน' });
      return;
    }

    if (newPassword.length < 4) {
      setStatus({ type: 'error', message: 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร' });
      return;
    }

    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/user/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus({ type: 'success', message: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว' });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setStatus({ type: 'error', message: data.error || 'เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน' });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, profilePicture }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus({ type: 'success', message: 'บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว' });
        // Update session to reflect new name/profile picture immediately
        await update({ name, username, profilePicture });
        router.refresh();
      } else {
        setStatus({ type: 'error', message: data.error || 'เกิดข้อผิดพลาดในการอัปเดตข้อมูล' });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setStatus({ type: 'error', message: 'ขนาดไฟล์รูปภาพต้องไม่เกิน 2MB' });
      return;
    }

    setIsUploading(true);
    setStatus(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setProfilePicture(data.url);
        setStatus({ type: 'success', message: 'อัปโหลดรูปภาพสำเร็จ กรุณากดบันทึกเพื่อยืนยัน' });
      } else {
        setStatus({ type: 'error', message: data.error || 'อัปโหลดรูปภาพล้มเหลว' });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์เพื่ออัปโหลดได้' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = ''; // clear input
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text)' }}>ตั้งค่าระบบ</h1>
      </div>

      {status && (
        <div style={{ 
          padding: '1rem', 
          borderRadius: 'var(--radius)', 
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          backgroundColor: status.type === 'success' ? 'rgba(46, 213, 115, 0.1)' : 'rgba(255, 71, 87, 0.1)',
          color: status.type === 'success' ? 'var(--success)' : 'var(--danger)',
          border: `1px solid ${status.type === 'success' ? 'var(--success)' : 'var(--danger)'}`
        }}>
          {status.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
          {status.message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        
        {/* Profile Details */}
        <div className="glass-panel">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text)' }}>
            <User size={20} />
            ข้อมูลส่วนตัว
          </h2>

          <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ 
                width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', 
                backgroundColor: 'var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '1rem', position: 'relative', border: '3px solid var(--primary-light)'
              }}>
                {profilePicture ? (
                  <img src={profilePicture} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <ImageIcon size={40} color="var(--text-muted)" />
                )}
                {isUploading && (
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: 'white', fontSize: '0.75rem' }}>Uploading...</span>
                  </div>
                )}
              </div>
              <input 
                type="file" 
                accept="image/*" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handleFileUpload} 
              />
              <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                className="btn"
                style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', color: 'var(--text)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                disabled={isUploading}
              >
                <Upload size={16} />
                อัปโหลดรูปภาพ
              </button>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                ชื่อ-นามสกุล
              </label>
              <input
                type="text"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                ชื่อผู้ใช้งาน (Username)
              </label>
              <input
                type="text"
                className="input-field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ marginTop: '1rem', alignSelf: 'flex-start' }}
              disabled={isLoading || isUploading}
            >
              {isLoading ? 'กำลังบันทึก...' : 'บันทึกข้อมูลส่วนตัว'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="glass-panel">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text)' }}>
            <KeyRound size={20} />
            เปลี่ยนรหัสผ่าน
          </h2>

          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                รหัสผ่านปัจจุบัน
              </label>
              <input
                type="password"
                className="input-field"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                รหัสผ่านใหม่
              </label>
              <input
                type="password"
                className="input-field"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={4}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                ยืนยันรหัสผ่านใหม่
              </label>
              <input
                type="password"
                className="input-field"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={4}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ marginTop: '1rem', alignSelf: 'flex-start' }}
              disabled={isLoading}
            >
              {isLoading ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่าน'}
            </button>
          </form>
        </div>
      </div>

      {/* LINE Notify Token */}
      <div className="glass-panel" style={{ marginTop: '2rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text)' }}>
          <AlertCircle size={20} />
          ตั้งค่าการแจ้งเตือน LINE Notify
        </h2>
        
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          นำ Token จาก <a href="https://notify-bot.line.me/" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>LINE Notify</a> มาใส่ที่นี่ เพื่อให้ระบบส่งข้อความแจ้งเตือนเมื่อมีการสั่งงานใหม่
        </p>

        <form onSubmit={async (e) => {
          e.preventDefault();
          setIsLoading(true);
          try {
            const res = await fetch("/api/settings", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ lineNotifyToken })
            });
            if (res.ok) {
              setStatus({ type: 'success', message: 'บันทึก LINE Token เรียบร้อย' });
            } else {
              setStatus({ type: 'error', message: 'ไม่สามารถบันทึกได้' });
            }
          } catch (err) {
            setStatus({ type: 'error', message: 'เกิดข้อผิดพลาดในการบันทึก' });
          } finally {
            setIsLoading(false);
          }
        }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
              LINE Notify Token
            </label>
            <input
              type="text"
              className="input-field"
              value={lineNotifyToken}
              onChange={(e) => setLineNotifyToken(e.target.value)}
              placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              style={{ maxWidth: '500px' }}
            />
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ marginTop: '1rem', alignSelf: 'flex-start' }}
            disabled={isLoading}
          >
            {isLoading ? 'กำลังบันทึก...' : 'บันทึก LINE Token'}
          </button>
        </form>
      </div>
    </div>
  );
}
