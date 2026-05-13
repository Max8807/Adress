import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, CornerDownLeft, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ScannerProps {
  onScan: (decodedText: string) => void;
  onClose: () => void;
  title: string;
  formats?: Html5QrcodeSupportedFormats[];
}

export default function Scanner({ onScan, onClose, title, formats }: ScannerProps) {
  const [error, setError] = useState<string | null>(null);
  const [lastCode, setLastCode] = useState<string | null>(null);
  const [confirmCount, setConfirmCount] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const html5QrCode = new Html5Qrcode("qr-reader");
    scannerRef.current = html5QrCode;

    const config = { 
      fps: 10, 
      qrbox: (viewWidth: number, viewHeight: number) => {
        // Ensure minimum dimensions of at least 50px as required by library
        const width = Math.max(250, viewWidth * 0.85);
        const height = Math.max(180, viewHeight * 0.4);
        return { width, height };
      },
      formatsToSupport: formats || [ 
        Html5QrcodeSupportedFormats.EAN_13, 
        Html5QrcodeSupportedFormats.CODE_128,
        Html5QrcodeSupportedFormats.UPC_A
      ]
    };

    html5QrCode.start(
      { facingMode: "environment" },
      config,
      (decodedText) => {
        if (isBlocked) return;

        // UPC-A to EAN-13 conversion
        let finalCode = decodedText;
        if (finalCode.length === 12) {
          finalCode = '0' + finalCode;
        }

        handleScanResult(finalCode);
      },
      (errorMessage) => {
        // Just noise usually
      }
    ).catch(err => {
      setError("Камера недоступна або зайнята");
      console.error(err);
    });

    return () => {
      if (scannerRef.current) {
        // Only attempt to stop if it was actually scanning
        if (scannerRef.current.isScanning) {
          scannerRef.current.stop().catch(e => console.warn("Scanner stop failed:", e));
        }
      }
    };
  }, [isBlocked]);

  const handleScanResult = (code: string) => {
    if (code === lastCode) {
      const nextCount = confirmCount + 1;
      if (nextCount >= 3) {
        // Success!
        onScan(code);
        setConfirmCount(0);
        setLastCode(null);
        
        // Block for 2.5s
        setIsBlocked(true);
        setTimeout(() => setIsBlocked(false), 2500);
      } else {
        setConfirmCount(nextCount);
      }
    } else {
      setLastCode(code);
      setConfirmCount(1);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col">
      {/* Header */}
      <div className="p-4 bg-[var(--bg-panel)] flex items-center justify-between border-b-2 border-[var(--brand-gold)]">
        <h2 className="text-sm font-black tracking-widest">{title}</h2>
        <button onClick={onClose} className="p-2 bg-[var(--bg-card)] rounded-lg">
          <X className="w-6 h-6 text-[var(--brand-gold)]" />
        </button>
      </div>

      {/* Viewport */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center bg-circuit">
        <div id="qr-reader" className="w-full h-full opacity-60" />
        
        {/* Overlay UI */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
          {/* Top Info */}
          <div className="absolute top-8 px-4 py-1 glass-card border-[var(--brand-blue)]/50">
             <span className="text-[10px] font-mono text-[var(--brand-blue)] font-black tracking-[0.2em]">ІЛЮМІНАТОР</span>
          </div>

          {/* Center Lens UI */}
          <div className="relative w-[300px] h-[300px] flex items-center justify-center">
            {/* Corner Markers */}
            <div className="absolute inset-0 border-[var(--brand-blue)]/20">
               <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[var(--brand-blue)] rounded-ss-xl" />
               <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[var(--brand-blue)] rounded-se-xl" />
               <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[var(--brand-blue)] rounded-es-xl" />
               <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[var(--brand-blue)] rounded-ee-xl" />
            </div>

            {/* Scanning Line Wave */}
            <div className="absolute left-0 right-0 h-40 flex items-center justify-center overflow-hidden">
               <div className="w-full h-px bg-gradient-to-r from-transparent via-[var(--brand-blue)] to-transparent shadow-[0_0_15px_var(--brand-blue)]" />
               {/* Waveform graphic Simulation */}
               <div className="absolute inset-y-0 left-4 w-12 flex items-center justify-center opacity-40">
                  <div className="h-full w-full bg-[repeating-linear-gradient(90deg,var(--brand-blue)_0px,transparent_4px)]" />
               </div>
            </div>

            {/* Lens Center */}
            <div className="w-48 h-48 rounded-full border-4 border-white/5 bg-gradient-to-br from-white/5 to-transparent relative flex items-center justify-center">
               <div className="absolute inset-0 rounded-full border border-[var(--brand-blue)]/20 animate-pulse" />
               <div className="w-40 h-40 rounded-full border-2 border-[var(--brand-blue)]/40 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-[var(--brand-blue)]/5 border border-[var(--brand-blue)]/20 shadow-inner" />
               </div>
            </div>
          </div>
          
          {/* Status indicator */}
          <AnimatePresence>
            {lastCode && !isBlocked && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="absolute bottom-20 text-center"
              >
                <div className="inline-flex flex-col items-center space-y-2">
                   <div className="flex space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className={`w-3 h-3 rounded-full border border-[var(--brand-blue)]/50 ${i <= confirmCount ? 'bg-[var(--brand-blue)] shadow-[0_0_10px_var(--brand-blue)]' : 'bg-transparent'}`} />
                      ))}
                   </div>
                   <span className="text-[12px] font-mono text-white font-black tracking-[0.2em] uppercase">ЗЧИТУВАННЯ {lastCode.slice(-4)}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {isBlocked && (
            <div className="absolute inset-0 bg-[var(--brand-blue)]/10 flex items-center justify-center animate-pulse">
              <div className="glass-card px-8 py-4 border-2 border-[var(--brand-blue)] scale-110">
                <span className="text-[var(--brand-blue)] font-black text-2xl tracking-tighter italic">CONFIRMED</span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="absolute inset-0 bg-black/90 flex items-center justify-center p-8 text-center">
            <div className="space-y-4">
              <Info className="w-12 h-12 text-red-500 mx-auto" />
              <p className="font-bold text-red-500">{error}</p>
              <button 
                onClick={onClose}
                className="industrial-btn-outline px-6 w-full"
              >
                Назад
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-4 bg-[var(--bg-panel)] flex flex-col items-center">
        <p className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-widest text-center mb-2">
          Тримайте штрих-код у центрі рамки<br/>Зчитування відбудеться після 3-х підтверджень
        </p>
      </div>
    </div>
  );
}
