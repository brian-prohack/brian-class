"use client";

import { useState, useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle, XCircle } from "lucide-react";

export default function StudentScanner() {
  const [scannerReady, setScannerReady] = useState(false);
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const router = useRouter();

  // Auto-open camera on mount
  useEffect(() => {
    // Small delay to ensure the DOM element is ready
    const timer = setTimeout(() => {
      startScanner();
    }, 300);
    return () => {
      clearTimeout(timer);
      stopScanner();
    };
  }, []);

  const startScanner = () => {
    if (scannerRef.current) return;
    const el = document.getElementById("student-qr-reader");
    if (!el) return;

    const isMobile = window.innerWidth < 768;
    const boxSize = isMobile ? Math.min(window.innerWidth - 80, 250) : 300;

    scannerRef.current = new Html5QrcodeScanner(
      "student-qr-reader",
      {
        fps: 15,
        qrbox: { width: boxSize, height: boxSize },
        aspectRatio: isMobile ? 1.0 : 1.333,
        showTorchButtonIfSupported: true,
        // Use back camera (environment) on mobile
        videoConstraints: {
          facingMode: isMobile ? { ideal: "environment" } : "user",
        },
      },
      false
    );
    scannerRef.current.render(onScanSuccess, onScanFailure);
    setScannerReady(true);
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch((e) => console.error(e));
      scannerRef.current = null;
      setScannerReady(false);
    }
  };

  const onScanSuccess = async (decodedText: string) => {
    if (lastScanned === decodedText || isProcessing) return;
    setLastScanned(decodedText);
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/attendance/student-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: decodedText }),
      });

      const data = await res.json();
      if (res.ok) {
        stopScanner();
        setSuccessMsg(data.message || "เช็คชื่อสำเร็จ!");
        router.refresh();
      } else {
        setErrorMsg(data.error || "QR Code ไม่ถูกต้องหรือหมดอายุ");
        // Allow re-scan after error
        setTimeout(() => {
          setLastScanned(null);
          setErrorMsg(null);
          setIsProcessing(false);
        }, 3000);
      }
    } catch (e) {
      setErrorMsg("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองอีกครั้ง");
      setTimeout(() => {
        setLastScanned(null);
        setErrorMsg(null);
        setIsProcessing(false);
      }, 3000);
    }
  };

  const onScanFailure = (_error: any) => {
    // Ignore routine scan failures
  };

  if (successMsg) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1rem',
        minHeight: '50vh',
        textAlign: 'center'
      }}>
        <CheckCircle size={80} style={{ color: 'var(--success)', marginBottom: '1.5rem' }} />
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--success)', marginBottom: '0.5rem' }}>
          เช็คชื่อสำเร็จ!
        </h2>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>{successMsg}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Header instruction */}
      <div style={{
        padding: '1rem',
        marginBottom: '0.5rem',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.95rem'
      }}>
        {isProcessing
          ? "⏳ กำลังบันทึกการเข้าเรียน..."
          : "📷 ส่องกล้องไปที่ QR Code บนหน้าจอของครู"}
      </div>

      {/* Error message */}
      {errorMsg && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.75rem 1.25rem',
          marginBottom: '1rem',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid var(--danger)',
          borderRadius: 'var(--radius)',
          color: 'var(--danger)',
          width: '100%',
          maxWidth: '500px',
          fontSize: '0.9rem'
        }}>
          <XCircle size={18} />
          {errorMsg}
        </div>
      )}

      {/* Scanner container - full width on mobile */}
      <div
        id="student-qr-reader"
        style={{
          width: '100%',
          maxWidth: '500px',
          borderRadius: 'var(--radius)',
          overflow: 'hidden',
          backgroundColor: '#000',
        }}
      />

      {/* Processing overlay */}
      {isProcessing && (
        <div style={{
          marginTop: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          color: 'var(--primary)',
          fontWeight: 600
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            border: '3px solid var(--primary)',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          กำลังเช็คชื่อ...
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        #student-qr-reader video {
          width: 100% !important;
          height: auto !important;
          border-radius: 8px;
        }
        #student-qr-reader img {
          display: none !important;
        }
        #student-qr-reader button {
          background: var(--primary) !important;
          color: white !important;
          border: none !important;
          border-radius: 8px !important;
          padding: 0.6rem 1.5rem !important;
          cursor: pointer !important;
          font-size: 1rem !important;
        }
        #student-qr-reader select {
          background: var(--surface) !important;
          color: var(--text) !important;
          border: 1px solid var(--border-color) !important;
          border-radius: 6px !important;
          padding: 0.4rem !important;
        }
        #student-qr-reader #qr-shaded-region {
          border: 3px solid var(--primary) !important;
          box-shadow: 0 0 0 9999px rgba(0,0,0,0.5) !important;
        }
      `}</style>
    </div>
  );
}
