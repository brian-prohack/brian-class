"use client";

import { useState } from "react";
import { Camera, Upload, Loader2, Trash2, X, Eye } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePictureUploader({
  currentUrl,
  userId
}: {
  currentUrl?: string | null;
  userId: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const router = useRouter();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) throw new Error("Upload failed");
      const { url } = await uploadRes.json();

      const updateRes = await fetch("/api/user/profile-picture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!updateRes.ok) throw new Error("Profile update failed");

      router.refresh();
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการลบรูปโปรไฟล์นี้?")) return;

    setDeleting(true);
    try {
      const res = await fetch("/api/user/profile-picture", {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete profile picture");

      setIsViewerOpen(false);
      router.refresh();
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการลบรูปภาพ");
      console.error(error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ position: "relative", display: "inline-block", marginBottom: "1rem" }}>
      <div 
        onClick={() => currentUrl && setIsViewerOpen(true)}
        style={{ 
          width: 140, 
          height: 140, 
          borderRadius: "50%", 
          backgroundColor: "var(--surface)", 
          border: "4px solid white",
          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.2), 0 4px 6px -2px rgba(0, 0, 0, 0.1)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: currentUrl ? `url(${currentUrl})` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
          cursor: currentUrl ? "pointer" : "default",
          position: "relative",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        className="profile-avatar-container"
      >
        {!currentUrl ? (
          <Camera size={44} style={{ color: "var(--text-muted)", opacity: 0.5 }} />
        ) : (
          <div 
            style={{
              position: "absolute",
              top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              opacity: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              transition: "opacity 0.2s ease",
            }}
            className="profile-avatar-overlay"
          >
            <Eye size={24} />
          </div>
        )}
      </div>
      
      <label 
        style={{ 
          position: "absolute", 
          bottom: 4, 
          right: 4, 
          backgroundColor: "var(--primary)", 
          color: "white",
          width: 38, 
          height: 38, 
          borderRadius: "50%", 
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          border: "3px solid white",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.15)",
          transition: "transform 0.2s ease",
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.08)"}
        onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
      >
        {uploading ? <Loader2 size={18} className="spin-animation" /> : <Upload size={18} />}
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          style={{ display: "none" }} 
          disabled={uploading}
        />
      </label>

      {/* Lightbox / Viewer Modal */}
      {isViewerOpen && currentUrl && (
        <div 
          style={{
            position: "fixed",
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: "rgba(10, 15, 30, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            backdropFilter: "blur(12px)",
            padding: "1rem",
            animation: "fadeIn 0.2s ease-out",
          }}
          onClick={() => setIsViewerOpen(false)}
        >
          <div 
            style={{
              backgroundColor: "var(--surface)",
              borderRadius: "24px",
              padding: "2rem",
              maxWidth: "100%",
              width: "360px",
              textAlign: "center",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setIsViewerOpen(false)}
              style={{
                position: "absolute",
                top: "1.25rem",
                right: "1.25rem",
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                cursor: "pointer",
                padding: "0.25rem",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.2s ease",
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.05)"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "1.5rem", color: "var(--text-main)" }}>รูปโปรไฟล์ของคุณ</h3>
            
            <div style={{
              width: "220px",
              height: "220px",
              borderRadius: "50%",
              margin: "0 auto 2rem",
              backgroundImage: `url(${currentUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              border: "5px solid rgba(56, 103, 214, 0.2)",
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)",
            }} />

            <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
              <button 
                onClick={handleDelete}
                disabled={deleting}
                className="btn btn-outline"
                style={{ 
                  color: "#ff4757", 
                  borderColor: "#ff4757",
                  padding: "0.6rem 1.2rem",
                  fontSize: "0.875rem",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  borderRadius: "12px",
                  fontWeight: 500,
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(255, 71, 87, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                {deleting ? <Loader2 size={16} className="spin-animation" /> : <Trash2 size={16} />}
                ลบรูปภาพ
              </button>
              <button 
                onClick={() => setIsViewerOpen(false)}
                className="btn btn-secondary"
                style={{ 
                  padding: "0.6rem 1.5rem",
                  fontSize: "0.875rem",
                  borderRadius: "12px",
                  fontWeight: 500,
                }}
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS style injection for hover overlay and spin */}
      <style>{`
        .profile-avatar-container:hover .profile-avatar-overlay {
          opacity: 1 !important;
        }
        .spin-animation {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
