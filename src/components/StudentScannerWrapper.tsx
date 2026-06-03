"use client";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const StudentScanner = dynamic(() => import("./StudentScanner"), { 
  ssr: false,
  loading: () => (
    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
      <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
      กำลังโหลดกล้อง...
    </div>
  )
});

export default function StudentScannerWrapper() {
  return <StudentScanner />;
}
