"use client";

import { useState, useRef, useEffect } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, ScanLine, Loader2, Camera } from "lucide-react";

export default function StudentScanner() {
  const [scannerReady, setScannerReady] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const scannerRef = useRef<any>(null);
  const router = useRouter();

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const startScanner = async () => {
    try {
      setIsStarting(true);
      setErrorMsg(null);

      if (scannerRef.current) {
        await stopScanner();
      }

      const el = document.getElementById("student-qr-reader");
      if (!el) {
        setIsStarting(false);
        return;
      }

      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const boxSize = isMobile ? Math.min(window.innerWidth - 80, 250) : 300;

      scannerRef.current = new Html5Qrcode("student-qr-reader");
      
      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: boxSize, height: boxSize },
          aspectRatio: isMobile ? 1.0 : 1.333,
        },
        onScanSuccess,
        onScanFailure
      );
      
      setScannerReady(true);
      setIsStarting(false);
    } catch (err) {
      console.error("Camera access error:", err);
      setErrorMsg("ไม่สามารถเปิดกล้องได้ กรุณากดอนุญาตให้สิทธิ์ใช้งานกล้อง หรือใช้เบราว์เซอร์อื่น");
      setIsStarting(false);
      setScannerReady(false);
      if (scannerRef.current) {
        scannerRef.current.clear();
        scannerRef.current = null;
      }
    }
  };

  const stopScanner = async () => {
    try {
      if (scannerRef.current) {
        const state = scannerRef.current.getState ? scannerRef.current.getState() : 0;
        if (state === 2) { // 2 = SCANNING
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
        scannerRef.current = null;
      }
    } catch (err) {
      console.error("Scanner cleanup error:", err);
    } finally {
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
        await stopScanner();
        setSuccessMsg(data.message || "เช็คชื่อสำเร็จ!");
        router.refresh();
      } else {
        setErrorMsg(data.error || "QR Code ไม่ถูกต้องหรือหมดอายุ");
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

  const onScanFailure = () => {
    // Ignore routine scan failures
  };

  if (successMsg) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', padding: '3rem 1rem', minHeight: '50vh', textAlign: 'center'
      }}>
        <CheckCircle size={96} style={{ color: 'var(--success)', marginBottom: '1.5rem', filter: 'drop-shadow(0 4px 12px rgba(16, 185, 129, 0.4))' }} />
        <h2 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)', marginBottom: '0.75rem' }}>
          เช็คชื่อสำเร็จ!
        </h2>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>{successMsg}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      {/* Visual Instruction Header */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '2rem 1rem 1.5rem', textAlign: 'center' }}>
        <div style={{
          position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: '80px', height: '80px', borderRadius: '24px',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(99, 102, 241, 0.2))',
          boxShadow: '0 8px 32px rgba(99, 102, 241, 0.15)', color: 'var(--primary)',
          animation: isProcessing ? 'none' : 'pulse 2s infinite'
        }}>
          {isProcessing ? <Loader2 size={40} style={{ animation: 'spin 1s linear infinite' }} /> : <ScanLine size={40} />}
        </div>
        
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            {isProcessing ? "กำลังบันทึกข้อมูล..." : "สแกน QR Code"}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
            {isProcessing ? "โปรดรอสักครู่" : "เล็งกล้องไปที่หน้าจอของครูเพื่อเช็คชื่อ"}
          </p>
        </div>
      </div>

      {/* Error message */}
      {errorMsg && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem 1.5rem', marginBottom: '1.5rem',
          backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', borderRadius: '12px',
          color: 'var(--danger)', width: '90%', maxWidth: '500px', fontSize: '1.05rem',
          boxShadow: '0 4px 12px rgba(239, 68, 68, 0.1)'
        }}>
          <XCircle size={24} style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: 500 }}>{errorMsg}</span>
        </div>
      )}

      {/* Camera Action Button */}
      {!scannerReady && !isProcessing && (
        <button 
          onClick={startScanner}
          disabled={isStarting}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
            width: '90%', maxWidth: '300px', padding: '1rem 1.5rem', marginBottom: '1.5rem',
            background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '16px',
            fontSize: '1.2rem', fontWeight: 600, cursor: isStarting ? 'not-allowed' : 'pointer',
            boxShadow: '0 8px 24px rgba(99, 102, 241, 0.3)', transition: 'transform 0.2s, box-shadow 0.2s',
            opacity: isStarting ? 0.7 : 1
          }}
        >
          {isStarting ? <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} /> : <Camera size={24} />}
          {isStarting ? 'กำลังเปิดกล้อง...' : 'เปิดกล้องสแกน'}
        </button>
      )}

      {/* Scanner container */}
      <div style={{ width: '100%', maxWidth: '500px', padding: '0 1rem', boxSizing: 'border-box' }}>
        <div
          id="student-qr-reader"
          style={{
            width: '100%', borderRadius: '20px', overflow: 'hidden', backgroundColor: scannerReady ? '#000' : 'transparent',
            boxShadow: scannerReady ? '0 12px 40px rgba(0,0,0,0.2)' : 'none',
            border: scannerReady ? '4px solid rgba(255,255,255,0.1)' : 'none',
            display: scannerReady ? 'block' : 'none'
          }}
        />
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4); }
          70% { box-shadow: 0 0 0 15px rgba(99, 102, 241, 0); }
          100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); }
        }
        #student-qr-reader video {
          width: 100% !important;
          height: auto !important;
          border-radius: 16px;
          object-fit: cover;
        }
      `}</style>
    </div>
  );
}
