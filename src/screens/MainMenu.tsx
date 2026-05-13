import React from 'react';
import { AppScreen } from '../types';
import { Settings, Locate, Box, Scan, Menu, LogOut, History } from 'lucide-react';
import { motion } from 'motion/react';
import { logout, auth } from '../services/firebaseService';

interface MainMenuProps {
  onNavigate: (screen: AppScreen) => void;
}

export default function MainMenu({ onNavigate }: MainMenuProps) {
  return (
    <div className="flex flex-col h-full bg-circuit p-6">
      {/* Top Header */}
      <div className="flex justify-between items-center mb-8 pt-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 flex items-center justify-center bg-[var(--brand-blue)]/20 rounded-lg border border-[var(--brand-blue)]/40 overflow-hidden shadow-[0_0_15px_rgba(0,210,255,0.2)]">
             <WarehouseIcon />
          </div>
          <h1 className="text-xl font-black tracking-tight text-white flex items-center space-x-1">
            <span>WMS</span>
            <span className="text-[var(--brand-blue)] glow-text font-black italic">PRO</span>
          </h1>
        </div>
        <button 
          onClick={logout}
          className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-lg border border-white/10 hover:bg-red-500/20 hover:border-red-500/50 transition-colors"
        >
          <LogOut className="w-5 h-5 text-white/70" />
        </button>
      </div>

      {/* Grid Menu */}
      <div className="flex-1 grid grid-cols-2 gap-4 auto-rows-fr mb-8">
        <MenuCard
          icon={<img src="https://img.icons8.com/isometric/512/barcode-scanner.png" className="w-20 h-20 object-contain icon-3d scale-125" alt="Scan" />}
          label="НОВЕ"
          subLabel="СКАНУВАННЯ"
          onClick={() => onNavigate('NEW_SCAN')}
          active
        />
        <MenuCard
          icon={<img src="https://img.icons8.com/isometric/512/past.png" className="w-20 h-20 object-contain icon-3d scale-110" alt="History" />}
          label="ПОПЕРЕДНІ"
          subLabel="СКАНУВАННЯ"
          onClick={() => onNavigate('HISTORY')}
        />
        <MenuCard
          icon={<img src="https://img.icons8.com/isometric/512/address.png" className="w-20 h-20 object-contain icon-3d scale-110" alt="Locations" />}
          label="КАТАЛОГ"
          subLabel="АДРЕС"
          onClick={() => onNavigate('ADDRESSES')}
        />
        <MenuCard
          icon={<img src="https://img.icons8.com/isometric/512/box.png" className="w-20 h-20 object-contain icon-3d scale-110" alt="Products" />}
          label="КАТАЛОГ"
          subLabel="ТОВАРІВ"
          onClick={() => onNavigate('PRODUCTS')}
        />
      </div>

      {/* Background session hint or footer */}
      <div className="p-4 glass-card h-24 flex-row items-center justify-between px-6 opacity-70 border-[var(--brand-blue)]/20">
        <div className="flex flex-col items-start translate-y-1">
          <span className="text-[10px] font-mono text-[var(--brand-blue)] font-black uppercase tracking-widest">Користувач</span>
          <span className="text-sm font-black italic truncate max-w-[120px]">{auth.currentUser?.displayName || 'Склад-1'}</span>
        </div>
        <div className="w-px h-10 bg-white/10" />
        <div className="flex flex-col items-end translate-y-1">
          <span className="text-[10px] font-mono text-[var(--text-muted)] font-black uppercase tracking-tighter">Система</span>
          <span className="text-sm font-black text-green-400 glow-text">ONLINE</span>
        </div>
      </div>
    </div>
  );
}

function MenuCard({ icon, label, subLabel, onClick, active }: { icon: React.ReactNode, label: string, subLabel: string, onClick: () => void, active?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`glass-card p-6 flex flex-col items-center justify-center space-y-3 group ${active ? 'border-[var(--brand-blue)]/40 bg-[var(--brand-blue)]/5' : ''}`}
    >
      <div className="neon-icon-wrapper">
        <div className="neon-icon-bg" />
        <div className="group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
      </div>
      <div className="flex flex-col items-center leading-tight">
        <span className="text-[11px] font-mono text-[var(--text-muted)] font-black uppercase tracking-widest opacity-80">{label}</span>
        <span className="text-sm font-black italic tracking-tighter text-white">{subLabel}</span>
      </div>
    </motion.button>
  );
}

function WarehouseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-[var(--brand-blue)]">
      <path d="M3 21h18" />
      <path d="M3 7v1a3 3 0 0 0 6 0V7m6 0v1a3 3 0 0 0 6 0V7" />
      <path d="M9 7h6" />
      <path d="M21 7V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v3" />
      <path d="M9 11v10" />
      <path d="M15 11v10" />
    </svg>
  );
}
