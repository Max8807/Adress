import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Scan, Plus, Trash2, CheckCircle2, ChevronRight, Hash, Box } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Scanner from '../components/common/Scanner';
import { firebaseService } from '../services/firebaseService';
import { ScanItem, ScanSession, Product, Location } from '../types';
import { Html5QrcodeSupportedFormats } from 'html5-qrcode';

interface ScanSessionScreenProps {
  onBack: () => void;
}

export default function ScanSessionScreen({ onBack }: ScanSessionScreenProps) {
  const [session, setSession] = useState<ScanSession | null>(null);
  const [showScanner, setShowScanner] = useState<'ADDRESS' | 'PRODUCT' | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    const unsubProducts = firebaseService.subscribeProducts(setProducts);
    const unsubLocations = firebaseService.subscribeLocations(setLocations);
    return () => {
      unsubProducts();
      unsubLocations();
    };
  }, []);

  const getProductByEan = (ean: string) => products.find(p => p.ean === ean);
  const getLocationByCode = (code: string) => locations.find(l => l.code === code);

  const startSession = (locationCode: string) => {
    const loc = getLocationByCode(locationCode);
    
    const newSession: ScanSession = {
      id: Date.now().toString(),
      locationCode,
      locationName: loc ? loc.name : `Адреса: ${locationCode}`,
      timestamp: new Date().toISOString(),
      items: [],
      isCompleted: false
    };
    setSession(newSession);
    setShowScanner(null);
  };

  const handleScanItem = (ean: string) => {
    if (!session) return;

    const product = getProductByEan(ean);
    const existingIndex = session.items.findIndex(i => i.ean === ean);

    const updatedItems = [...session.items];
    if (existingIndex >= 0) {
      updatedItems[existingIndex].quantity += 1;
      updatedItems[existingIndex].timestamp = new Date().toISOString();
    } else {
      updatedItems.unshift({
        ean,
        partNumber: product ? product.partNumber : 'Unknown',
        name: product ? product.name : 'Unknown Product',
        quantity: 1,
        timestamp: new Date().toISOString()
      });
    }

    setSession({ ...session, items: updatedItems });
  };

  const finishSession = async () => {
    if (!session) return;
    await firebaseService.addSession({ ...session, isCompleted: true });
    onBack();
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-deep)]">
      {/* Header */}
      <div className="p-4 bg-[var(--bg-panel)] flex items-center space-x-4 border-b-2 border-[var(--brand-blue)]">
        <button onClick={onBack} className="p-2 bg-[var(--bg-panel)] rounded-lg border border-white/10">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-xl font-black italic tracking-tighter">Нове сканування</h1>
      </div>

      {/* Address Header Section */}
      <div className="p-4 bg-circuit border-b-2 border-[var(--brand-blue)]/30">
         <div className="glass-card p-4 glow-blue relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-[var(--brand-blue)]" />
            <div className="flex flex-col items-center">
               <span className="text-[10px] font-mono text-[var(--brand-blue)] font-black uppercase tracking-[0.3em] mb-2">ПОТОЧНА АДРЕСА</span>
               {session ? (
                 <div className="flex flex-col items-center">
                    <span className="text-2xl font-black italic uppercase tracking-tight text-white">{session.locationName}</span>
                    <div className="mt-2 px-3 py-0.5 bg-[var(--brand-blue)]/20 rounded-full border border-[var(--brand-blue)]/40">
                      <span className="text-[10px] font-mono font-black text-[var(--brand-blue)] tracking-widest leading-none">ACTIVE SESSION</span>
                    </div>
                 </div>
               ) : (
                 <button 
                   onClick={() => setShowScanner('ADDRESS')}
                   className="w-full flex flex-col items-center space-y-2 py-2"
                 >
                   <span className="text-lg font-black text-white/40 uppercase animate-pulse">Оберіть Адресу</span>
                   <div className="w-12 h-1 bg-white/10 rounded-full" />
                 </button>
               )}
            </div>
         </div>
      </div>

      {/* List Section */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
         <AnimatePresence mode="popLayout">
            {session?.items.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-6 opacity-30">
                  <BoxGhostIcon />
                  <p className="font-mono text-xs uppercase tracking-widest font-black">СПИСОК ТОВАРІВ ПОРОЖНІЙ</p>
               </div>
            ) : (
                session?.items.map((item, index) => {
                  const product = getProductByEan(item.ean);
                  return (
                    <motion.div
                      key={item.ean + index}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: 20, opacity: 0 }}
                      className="industrial-card group relative flex items-center space-x-4"
                    >
                      <div className="w-14 h-14 flex-shrink-0 bg-white/5 rounded-lg border border-white/10 overflow-hidden flex items-center justify-center">
                        {product?.imageUrl ? (
                          <img 
                            src={product.imageUrl} 
                            alt={item.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Box className="w-6 h-6 text-white/20" />
                        )}
                      </div>
                      <div className="flex-1 flex justify-between items-start min-w-0">
                        <div className="flex flex-col pr-4 min-w-0">
                           <span className="text-lg font-black italic tracking-tight truncate">{item.partNumber}</span>
                           <span className="text-[11px] text-[var(--text-muted)] font-bold uppercase truncate">{item.name}</span>
                           <span className="text-[10px] font-mono text-[var(--brand-blue)] mt-1 opacity-60">EAN: {item.ean}</span>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className="text-2xl font-black text-[var(--brand-blue)] italic">x{item.quantity}</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
            )}
         </AnimatePresence>
      </div>

      {/* Footer Controls */}
      <div className="p-4 bg-[var(--bg-panel)] border-t-2 border-[var(--brand-blue)]/20 space-y-4">
        {session ? (
          <>
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowScanner('PRODUCT')}
                className="industrial-btn flex-1 space-x-3"
              >
                <Scan className="w-6 h-6" />
                <span>СКАНУВАТИ ТОВАР</span>
              </button>
              <button 
                onClick={() => setShowManualInput(!showManualInput)}
                className="industrial-btn-outline w-16"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
            
            {showManualInput && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="flex space-x-2"
              >
                <input 
                  type="text" 
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="ВВЕДІТЬ КОД"
                  className="flex-1 bg-[var(--bg-card)] border-2 border-[var(--brand-blue)] px-4 h-12 text-white font-mono uppercase rounded-lg outline-none"
                />
                <button 
                  onClick={() => {
                    handleScanItem(manualCode);
                    setManualCode('');
                    setShowManualInput(false);
                  }}
                  className="industrial-btn px-6"
                >
                   OK
                </button>
              </motion.div>
            )}

            <button 
              onClick={finishSession}
              disabled={session.items.length === 0}
              className="w-full industrial-btn-outline border-green-500 text-green-500 space-x-3 h-14 disabled:opacity-30 disabled:border-gray-700 disabled:text-gray-700"
            >
              <CheckCircle2 className="w-6 h-6" />
              <span className="text-xl italic font-black">ЗАВЕРШИТИ ПРИЙОМ</span>
            </button>
          </>
        ) : (
          <div className="text-center p-4">
            <p className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-widest italic">Сканування товарів заблоковано до вибору адреси</p>
          </div>
        )}
      </div>

      {/* Scanner Overlays */}
      {showScanner === 'ADDRESS' && (
        <Scanner 
          title="СКАНУВАННЯ АДРЕСИ / ОСЕРЕДКУ"
          onScan={startSession}
          onClose={() => setShowScanner(null)}
          formats={[Html5QrcodeSupportedFormats.CODE_128]}
        />
      )}
      {showScanner === 'PRODUCT' && (
        <Scanner 
          title="СКАНУВАННЯ ТОВАРУ (EAN-13)"
          onScan={handleScanItem}
          onClose={() => setShowScanner(null)}
          formats={[Html5QrcodeSupportedFormats.EAN_13, Html5QrcodeSupportedFormats.UPC_A]}
        />
      )}
    </div>
  );
}

function BoxGhostIcon() {
  return (
    <div className="relative w-24 h-24 border-4 border-white/5 bg-white/2 rounded-3xl flex items-center justify-center">
       <Hash className="w-12 h-12 text-white/10" />
    </div>
  );
}
