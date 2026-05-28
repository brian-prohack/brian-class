"use client";

import { useState, useEffect } from "react";
import QRCodeDisplay from "./QRCodeDisplay";
import { RefreshCw } from "lucide-react";

export default function DynamicQRDisplay() {
  const [token, setToken] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState<number>(5);

  useEffect(() => {
    // Fetch initial token
    fetchToken();

    // Set interval to fetch new token every 5 seconds
    const interval = setInterval(() => {
      fetchToken();
      setTimeLeft(5);
    }, 5000);

    // Countdown timer
    const countdown = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(countdown);
    };
  }, []);

  const fetchToken = async () => {
    try {
      const res = await fetch("/api/attendance/dynamic-token");
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
      }
    } catch (err) {
      console.error("Failed to fetch token", err);
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>สแกนเพื่อเช็คชื่อเข้าเรียน</h3>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
        <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: '8px', border: '2px solid var(--border-color)' }}>
          {token ? (
            <QRCodeDisplay text={token} size={300} />
          ) : (
            <div style={{ width: 300, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              กำลังโหลด...
            </div>
          )}
        </div>
      </div>
      <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
        <RefreshCw size={16} className={timeLeft === 5 ? "spin-animation" : ""} />
        รหัสจะเปลี่ยนใหม่ในอีก <strong style={{ color: 'var(--primary)', width: '20px' }}>{timeLeft}</strong> วินาที
      </p>
    </div>
  );
}
