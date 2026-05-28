"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, User as UserIcon } from "lucide-react";

type Message = {
  id: string;
  content: string;
  createdAt: string;
  sender: {
    name: string;
    role: string;
    profilePicture?: string | null;
  };
};

export default function LeaveChat({
  leaveId,
  initialMessages,
  currentUserId
}: {
  leaveId: string;
  initialMessages: Message[];
  currentUserId: string;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/leave/${leaveId}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newMessage })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, data]);
        setNewMessage("");
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '400px' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md) var(--radius-md) 0 0' }}>
        {messages.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>ยังไม่มีข้อความ เริ่มต้นพิมพ์ข้อความเพื่อติดต่อครูผู้สอน</p>
        ) : (
          messages.map(msg => {
            const isMe = msg.sender.role === "STUDENT"; // for student view, student is me
            // If we use this in teacher view, we'll need to check role dynamically or pass currentUserId
            const alignRight = msg.sender.role === "STUDENT"; 

            return (
              <div key={msg.id} style={{ display: 'flex', gap: '0.5rem', alignSelf: alignRight ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                {!alignRight && (
                  <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, backgroundImage: msg.sender.profilePicture ? `url(${msg.sender.profilePicture})` : 'none', backgroundSize: 'cover' }}>
                    {!msg.sender.profilePicture && <UserIcon size={16} />}
                  </div>
                )}
                
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: alignRight ? 'flex-end' : 'flex-start' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{msg.sender.name}</span>
                  <div style={{ 
                    padding: '0.75rem 1rem', 
                    borderRadius: '1rem', 
                    backgroundColor: alignRight ? 'var(--primary)' : 'white',
                    color: alignRight ? 'white' : 'var(--text-main)',
                    border: alignRight ? 'none' : '1px solid var(--border-color)',
                    borderBottomRightRadius: alignRight ? 0 : '1rem',
                    borderBottomLeftRadius: alignRight ? '1rem' : 0
                  }}>
                    {msg.content}
                  </div>
                  <span style={{ fontSize: '0.625rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {new Date(msg.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {alignRight && (
                  <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, backgroundImage: msg.sender.profilePicture ? `url(${msg.sender.profilePicture})` : 'none', backgroundSize: 'cover', border: '1px solid var(--border-color)' }}>
                    {!msg.sender.profilePicture && <UserIcon size={16} />}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem', padding: '1rem', backgroundColor: 'var(--surface)', borderTop: '1px solid var(--border-color)', borderRadius: '0 0 var(--radius-md) var(--radius-md)' }}>
        <input 
          type="text" 
          value={newMessage} 
          onChange={e => setNewMessage(e.target.value)}
          placeholder="พิมพ์ข้อความที่นี่..."
          className="input-field"
          style={{ flex: 1 }}
        />
        <button type="submit" disabled={loading || !newMessage.trim()} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
