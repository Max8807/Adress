import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Calendar, MapPin, ChevronRight, LayoutList, Trash2, Box, Hash } from 'lucide-react';
import { firebaseService } from '../services/firebaseService';
import { ScanSession, Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface HistoryScreenProps {
  onBack: () => void;
}

export default function HistoryScreen({ onBack }: HistoryScreenProps) {
  const [sessions, setSessions] = useState<ScanSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<ScanSession | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const unsubSessions = firebaseService.subscribeSessions(setSessions);
    const unsubProducts = firebaseService.subscribeProducts(setProducts);
    return () => {
      unsubSessions();
      unsubProducts();
    };
  }, []);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString() + ' | ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const deleteSession = async (id: string) => {
    if (confirm('Видалити цей запис?')) {
      await firebaseService.deleteSession(id);
      setSelectedSession(null);
    }
  };

  const getProductByEan = (ean: string) => products.find(p => p.ean === ean);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-deep)]">
      {/* Header */}
      <div className="p-4 bg-[var(--bg-panel)] flex items-center space-x-4 border-b-2 border-[var(--brand-blue)]">
        <button onClick={selectedSession ? () => setSelectedSession(null) : onBack} className="p-2 bg-[var(--bg-panel)] rounded-lg border border-white/10">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-xl font-black italic tracking-tighter">
          {selectedSession ? 'ДЕТАЛІ СЕСІЇ' : 'ПОПЕРЕДНІ СКАНУВАННЯ'}
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        <AnimatePresence mode="wait">
          {!selectedSession ? (
            <motion.div 
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {sessions.length === 0 ? (
                 <div className="py-24 text-center opacity-30 flex flex-col items-center">
                    <Clock className="w-16 h-16 mb-4" />
                    <p className="font-mono text-xs uppercase font-black">ІСТОРІЯ ПОРОЖНЯ</p>
                 </div>
              ) : (
                sessions.map(session => (
                  <button 
                    key={session.id}
                    onClick={() => setSelectedSession(session)}
                    className="w-full industrial-card flex items-center justify-between text-left group"
                  >
                     <div className="flex flex-col">
                        <div className="flex items-center space-x-2 mb-1">
                           <MapPin className="w-4 h-4 text-[var(--brand-blue)]" />
                           <span className="text-lg font-black italic uppercase tracking-tight">{session.locationName}</span>
                        </div>
                        <div className="flex items-center space-x-3 text-[10px] font-mono text-[var(--text-muted)] font-black uppercase">
                           <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {formatDate(session.timestamp)}</span>
                           <span className="text-[var(--brand-blue)]">SKU: {session.items.length}</span>
                        </div>
                     </div>
                     <ChevronRight className="w-6 h-6 text-[var(--text-muted)] group-hover:text-[var(--brand-blue)] transition-colors" />
                  </button>
                ))
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="detail"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="space-y-3"
            >
               <div className="bg-[var(--bg-panel)] p-4 rounded-xl border border-white/5 mb-6">
                  <div className="flex justify-between items-start">
                     <div className="flex flex-col">
                        <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase mb-1">АДРЕСА ПРИЙОМКИ</span>
                        <span className="text-2xl font-black italic uppercase text-[var(--brand-blue)]">{selectedSession.locationName}</span>
                     </div>
                     <button 
                       onClick={() => deleteSession(selectedSession.id)}
                       className="p-2 text-red-500 bg-red-500/10 rounded-lg"
                     >
                       <Trash2 className="w-5 h-5" />
                     </button>
                  </div>
               </div>

               {selectedSession.items.map((item, idx) => {
                 const product = getProductByEan(item.ean);
                 return (
                   <div key={idx} className="industrial-card flex items-center space-x-4">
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
                           <span className="text-xl font-black italic tracking-tighter truncate">{item.partNumber}</span>
                           <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1 truncate">{product?.name || item.name}</span>
                           <span className="text-[10px] font-mono text-[var(--brand-blue)]/50">EAN: {item.ean}</span>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className="text-2xl font-black italic text-[var(--brand-blue)]">x{item.quantity}</span>
                        </div>
                      </div>
                   </div>
                 );
               })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
