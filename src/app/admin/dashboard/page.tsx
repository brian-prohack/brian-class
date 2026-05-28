"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Search, Edit2, Plus, Eye, EyeOff, Trash2, X } from "lucide-react";

export default function AdminDashboard() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // User Modal State (Used for both Create and Edit)
  const [userModal, setUserModal] = useState<{
    isOpen: boolean;
    mode: "CREATE" | "EDIT";
    userId: string;
    username: string;
    name: string;
    role: string;
    password: "";
  }>({
    isOpen: false,
    mode: "CREATE",
    userId: "",
    username: "",
    name: "",
    role: "TEACHER",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.username.includes(searchTerm) || 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenCreate = () => {
    setUserModal({
      isOpen: true,
      mode: "CREATE",
      userId: "",
      username: "",
      name: "",
      role: "TEACHER",
      password: "",
    });
    setShowPassword(false);
  };

  const handleOpenEdit = (user: any) => {
    setUserModal({
      isOpen: true,
      mode: "EDIT",
      userId: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      password: "",
    });
    setShowPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = userModal.mode === "CREATE" 
        ? "/api/admin/users" 
        : `/api/admin/users/${userModal.userId}`;
      
      const method = userModal.mode === "CREATE" ? "POST" : "PUT";
      
      const body: any = {
        username: userModal.username,
        name: userModal.name,
        role: userModal.role,
      };

      if (userModal.password) {
        body.password = userModal.password;
      } else if (userModal.mode === "CREATE") {
        alert("กรุณากรอกรหัสผ่านสำหรับบัญชีใหม่");
        return;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.ok) {
        alert(userModal.mode === "CREATE" ? "สร้างบัญชีผู้ใช้สำเร็จ!" : "แก้ไขบัญชีผู้ใช้สำเร็จ!");
        setUserModal({ ...userModal, isOpen: false });
        fetchUsers();
      } else {
        alert(data.error || "เกิดข้อผิดพลาดในการดำเนินการ");
      }
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    if (!confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบบัญชีของ "${name}"? การดำเนินการนี้ไม่สามารถย้อนกลับได้`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (res.ok) {
        alert("ลบบัญชีผู้ใช้สำเร็จ!");
        setUserModal({ ...userModal, isOpen: false });
        fetchUsers();
      } else {
        alert(data.error || "เกิดข้อผิดพลาดในการลบผู้ใช้งาน");
      }
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    }
  };

  if (session?.user?.role !== "ADMIN") {
    return <div style={{ padding: "2rem" }}>Unauthorized. คุณไม่มีสิทธิ์เข้าถึงหน้านี้</div>;
  }

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>ระบบจัดการผู้ใช้งาน (Admin)</h1>
        <button 
          onClick={handleOpenCreate}
          style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            gap: "0.5rem", 
            backgroundColor: "#4f46e5", 
            color: "white", 
            padding: "0.625rem 1.25rem", 
            borderRadius: "0.5rem", 
            border: "none", 
            fontWeight: "600", 
            cursor: "pointer",
            boxShadow: "0 4px 6px -1px rgba(79, 70, 229, 0.1)"
          }}
        >
          <Plus size={20} />
          สร้างบัญชีผู้ใช้ใหม่
        </button>
      </div>
      
      <div style={{ marginBottom: "1.5rem", display: "flex", gap: "1rem", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, maxWidth: "400px" }}>
          <Search size={20} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
          <input 
            type="text" 
            placeholder="ค้นหาชื่อ, ชื่อผู้ใช้ หรือบทบาท..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", padding: "0.625rem 0.625rem 0.625rem 2.5rem", borderRadius: "0.5rem", border: "1px solid #d1d5db", fontSize: "0.95rem" }}
          />
        </div>
      </div>

      <div style={{ backgroundColor: "white", borderRadius: "0.75rem", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.02)", overflow: "hidden", border: "1px solid #f1f5f9" }}>
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>กำลังโหลดข้อมูล...</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              <tr>
                <th style={{ padding: "1rem 1.5rem", textAlign: "left", fontSize: "0.8rem", fontWeight: "600", color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>ชื่อผู้ใช้ (Username)</th>
                <th style={{ padding: "1rem 1.5rem", textAlign: "left", fontSize: "0.8rem", fontWeight: "600", color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>ชื่อ-นามสกุล</th>
                <th style={{ padding: "1rem 1.5rem", textAlign: "left", fontSize: "0.8rem", fontWeight: "600", color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>บทบาท / ตำแหน่ง</th>
                <th style={{ padding: "1rem 1.5rem", textAlign: "right", fontSize: "0.8rem", fontWeight: "600", color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id} style={{ borderBottom: "1px solid #f1f5f9", transition: "background-color 0.2s" }}>
                  <td style={{ padding: "1rem 1.5rem", whiteSpace: "nowrap", fontWeight: "500", color: "#0f172a" }}>{user.username}</td>
                  <td style={{ padding: "1rem 1.5rem", whiteSpace: "nowrap", color: "#334155" }}>{user.name}</td>
                  <td style={{ padding: "1rem 1.5rem", whiteSpace: "nowrap" }}>
                    <span style={{ 
                      padding: "0.35rem 0.85rem", 
                      borderRadius: "9999px", 
                      fontSize: "0.75rem", 
                      fontWeight: "600",
                      backgroundColor: user.role === 'ADMIN' ? '#fee2e2' : user.role === 'TEACHER' ? '#dbeafe' : '#dcfce7',
                      color: user.role === 'ADMIN' ? '#991b1b' : user.role === 'TEACHER' ? '#1e40af' : '#15803d'
                    }}>
                      {user.role === 'ADMIN' ? 'ผู้ดูแลระบบ (ADMIN)' : user.role === 'TEACHER' ? 'ครูผู้สอน (TEACHER)' : 'นักเรียน (STUDENT)'}
                    </span>
                  </td>
                  <td style={{ padding: "1rem 1.5rem", whiteSpace: "nowrap", textAlign: "right" }}>
                    <button 
                      onClick={() => handleOpenEdit(user)}
                      style={{ 
                        color: "#4f46e5", 
                        background: "rgba(79, 70, 229, 0.05)", 
                        border: "none", 
                        padding: "0.5rem 1rem", 
                        borderRadius: "0.375rem", 
                        fontWeight: "600", 
                        fontSize: "0.875rem", 
                        cursor: "pointer", 
                        display: "inline-flex", 
                        alignItems: "center", 
                        gap: "0.35rem",
                        transition: "all 0.2s"
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(79, 70, 229, 0.1)" }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "rgba(79, 70, 229, 0.05)" }}
                    >
                      <Edit2 size={14} /> แก้ไขข้อมูล
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>ไม่พบข้อมูลผู้ใช้งานที่ค้นหา</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* CREATE & EDIT USER MODAL */}
      {userModal.isOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ backgroundColor: "white", borderRadius: "1rem", width: "100%", maxWidth: "460px", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)", overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 2rem", borderBottom: "1px solid #f1f5f9" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: "700", color: "#0f172a", margin: 0 }}>
                {userModal.mode === "CREATE" ? "สร้างบัญชีผู้ใช้งานใหม่" : "แก้ไขบัญชีผู้ใช้งาน"}
              </h2>
              <button 
                onClick={() => setUserModal({ ...userModal, isOpen: false })}
                style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex" }}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ padding: "2rem" }}>
              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", color: "#334155", marginBottom: "0.5rem" }}>ชื่อ-นามสกุล</label>
                <input 
                  type="text" 
                  required
                  value={userModal.name}
                  onChange={(e) => setUserModal({ ...userModal, name: e.target.value })}
                  style={{ width: "100%", padding: "0.625rem 0.875rem", border: "1px solid #d1d5db", borderRadius: "0.5rem", fontSize: "0.95rem" }}
                  placeholder="กรอกชื่อ-นามสกุลผู้ใช้งาน"
                />
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", color: "#334155", marginBottom: "0.5rem" }}>บทบาท / ตำแหน่ง</label>
                <select
                  value={userModal.role}
                  onChange={(e) => setUserModal({ ...userModal, role: e.target.value })}
                  style={{ width: "100%", padding: "0.625rem 0.875rem", border: "1px solid #d1d5db", borderRadius: "0.5rem", fontSize: "0.95rem", backgroundColor: "white" }}
                >
                  <option value="TEACHER">ครูผู้สอน (TEACHER)</option>
                  <option value="STUDENT">นักเรียน (STUDENT)</option>
                  <option value="ADMIN">ผู้ดูแลระบบ (ADMIN)</option>
                </select>
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", color: "#334155", marginBottom: "0.5rem" }}>ชื่อผู้ใช้ (Username)</label>
                <input 
                  type="text" 
                  required
                  value={userModal.username}
                  onChange={(e) => setUserModal({ ...userModal, username: e.target.value })}
                  style={{ width: "100%", padding: "0.625rem 0.875rem", border: "1px solid #d1d5db", borderRadius: "0.5rem", fontSize: "0.95rem" }}
                  placeholder="กรอกชื่อผู้ใช้สำหรับล็อกอิน"
                />
              </div>

              <div style={{ marginBottom: "2rem" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", color: "#334155", marginBottom: "0.5rem" }}>
                  {userModal.mode === "CREATE" ? "รหัสผ่าน" : "รหัสผ่านใหม่ (ปล่อยว่างหากไม่ต้องการเปลี่ยน)"}
                </label>
                <div style={{ position: "relative" }}>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    required={userModal.mode === "CREATE"}
                    value={userModal.password}
                    onChange={(e) => setUserModal({ ...userModal, password: e.target.value as any })}
                    style={{ width: "100%", padding: "0.625rem 2.5rem 0.625rem 0.875rem", border: "1px solid #d1d5db", borderRadius: "0.5rem", fontSize: "0.95rem" }}
                    placeholder={userModal.mode === "CREATE" ? "กรอกรหัสผ่าน" : "กรอกรหัสผ่านใหม่"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", borderTop: "1px solid #f1f5f9", paddingTop: "1.5rem" }}>
                {userModal.mode === "EDIT" ? (
                  <button 
                    type="button" 
                    onClick={() => handleDeleteUser(userModal.userId, userModal.name)}
                    style={{ 
                      display: "inline-flex", 
                      alignItems: "center", 
                      gap: "0.35rem", 
                      color: "#dc2626", 
                      backgroundColor: "rgba(220, 38, 38, 0.05)", 
                      border: "none", 
                      padding: "0.625rem 1rem", 
                      borderRadius: "0.5rem", 
                      fontWeight: "600", 
                      cursor: "pointer" 
                    }}
                  >
                    <Trash2 size={16} /> ลบบัญชี
                  </button>
                ) : <div />}

                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button 
                    type="button" 
                    onClick={() => setUserModal({ ...userModal, isOpen: false })}
                    style={{ padding: "0.625rem 1.25rem", border: "1px solid #d1d5db", borderRadius: "0.5rem", backgroundColor: "white", color: "#334155", fontWeight: "600", cursor: "pointer" }}
                  >
                    ยกเลิก
                  </button>
                  <button 
                    type="submit"
                    style={{ padding: "0.625rem 1.25rem", backgroundColor: "#4f46e5", color: "white", border: "none", borderRadius: "0.5rem", fontWeight: "600", cursor: "pointer" }}
                  >
                    {userModal.mode === "CREATE" ? "สร้างบัญชี" : "บันทึกข้อมูล"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
