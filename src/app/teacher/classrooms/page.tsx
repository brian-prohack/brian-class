"use client";

import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, Check, Users } from "lucide-react";
import styles from "./classrooms.module.css";

type Classroom = {
  id: string;
  name: string;
  _count?: {
    students: number;
  };
};

export default function ClassroomsPage() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [error, setError] = useState("");

  const fetchClassrooms = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/classrooms");
      const data = await res.json();
      if (res.ok) {
        setClassrooms(data.classrooms);
      }
    } catch (err) {
      console.error("Error fetching classrooms:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setError("กรุณากรอกชื่อห้องเรียน");
      return;
    }

    try {
      const url = editingId ? `/api/classrooms/${editingId}` : "/api/classrooms";
      const method = editingId ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameInput.trim() })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setIsModalOpen(false);
        setEditingId(null);
        setNameInput("");
        setError("");
        fetchClassrooms();
      } else {
        setError(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (err) {
      setError("เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  const handleDelete = async (id: string, count: number) => {
    if (count > 0) {
      alert(`ไม่สามารถลบได้! มีนักเรียนอยู่ในห้องนี้ ${count} คน กรุณาย้ายหรือลบนักเรียนก่อน`);
      return;
    }

    if (confirm("คุณแน่ใจหรือไม่ว่าต้องการลบห้องเรียนนี้?")) {
      try {
        const res = await fetch(`/api/classrooms/${id}`, {
          method: "DELETE"
        });
        const data = await res.json();
        
        if (res.ok) {
          fetchClassrooms();
        } else {
          alert(data.error || "เกิดข้อผิดพลาดในการลบ");
        }
      } catch (err) {
        alert("เกิดข้อผิดพลาดในการลบ");
      }
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setNameInput("");
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (classroom: Classroom) => {
    setEditingId(classroom.id);
    setNameInput(classroom.name);
    setError("");
    setIsModalOpen(true);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>จัดการห้องเรียน</h1>
          <p className={styles.subtitle}>เพิ่ม ลบ หรือแก้ไขชื่อห้องเรียนทั้งหมดของคุณ</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={20} />
          เพิ่มห้องเรียนใหม่
        </button>
      </header>

      {isLoading ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
          กำลังโหลดข้อมูล...
        </div>
      ) : classrooms.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
          <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>ยังไม่มีห้องเรียน</h3>
          <p style={{ color: 'var(--text-muted)' }}>คลิกปุ่ม "เพิ่มห้องเรียนใหม่" เพื่อสร้างห้องแรกของคุณ</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {classrooms.map((c) => (
            <div key={c.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>{c.name}</h3>
                <div className={styles.cardActions}>
                  <button 
                    className={styles.iconBtn} 
                    onClick={() => openEditModal(c)}
                    title="แก้ไขชื่อห้องเรียน"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    className={`${styles.iconBtn} ${styles.dangerBtn}`} 
                    onClick={() => handleDelete(c.id, c._count?.students || 0)}
                    title="ลบห้องเรียน"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className={styles.cardBody}>
                <div className={styles.statItem}>
                  <span className={styles.statLabel}>จำนวนนักเรียน</span>
                  <span className={styles.statValue}>{c._count?.students || 0} คน</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                {editingId ? "แก้ไขชื่อห้องเรียน" : "เพิ่มห้องเรียนใหม่"}
              </h2>
              <button className={styles.closeBtn} onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className={styles.modalBody}>
              {error && <div className={styles.errorMsg}>{error}</div>}
              
              <div className={styles.formGroup}>
                <label className={styles.label}>ชื่อห้องเรียน</label>
                <input
                  type="text"
                  className="input-field"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="เช่น ม.1/1, ห้องเรียนรวม, etc."
                  autoFocus
                />
              </div>
              
              <div className={styles.modalActions}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setIsModalOpen(false)}
                >
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary">
                  <Check size={18} />
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
