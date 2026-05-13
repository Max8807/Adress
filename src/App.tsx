import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppScreen, ScanSession } from './types';
import { auth, loginWithGoogle, firebaseService } from './services/firebaseService';
import { onAuthStateChanged, User } from 'firebase/auth';
import MainMenu from './screens/MainMenu';
import ScanSessionScreen from './screens/ScanSessionScreen';
import HistoryScreen from './screens/HistoryScreen';
import AddressCatalogScreen from './screens/AddressCatalogScreen';
import ProductCatalogScreen from './screens/ProductCatalogScreen';
import SettingsScreen from './screens/SettingsScreen';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('MENU');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    firebaseService.testConnection();
    return () => unsubscribe();
  }, []);

  const PageTransition = ({ children, transitionKey }: { children: React.ReactNode, transitionKey: string }) => (
    <motion.div
      key={transitionKey}
      initial={{ x: 390, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -390, opacity: 0 }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="absolute inset-0 w-full h-full"
    >
      {children}
    </motion.div>
  );

  if (loading) {
    return (
      <div className="mobile-container flex items-center justify-center bg-circuit">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 border-4 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin glow-blue" />
          <span className="text-[var(--brand-blue)] font-black tracking-widest animate-pulse">INITIATING...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mobile-container flex flex-col items-center justify-center bg-circuit p-12">
        <div className="mb-12 flex flex-col items-center">
          <div className="w-24 h-24 mb-6 flex items-center justify-center bg-[var(--brand-blue)]/20 rounded-2xl border border-[var(--brand-blue)] shadow-[0_0_30px_rgba(0,210,255,0.3)]">
            <WarehouseIconLarge />
          </div>
          <h1 className="text-4xl font-black text-white italic glow-text">WMS <span className="text-[var(--brand-blue)]">PRO</span></h1>
          <p className="text-[var(--text-muted)] font-mono text-[10px] tracking-widest mt-2 uppercase">Industrial Logistics Solution</p>
        </div>

        <button 
          onClick={loginWithGoogle}
          className="industrial-btn w-full glow-blue space-x-3 active:scale-95 transition-transform"
        >
          <span className="text-lg">УВІЙТИ ЧЕРЕЗ GOOGLE</span>
        </button>
        
        <p className="mt-8 text-[10px] text-white/30 text-center font-mono uppercase tracking-tighter">
          Secure Access Required<br/>Authorized Personnel Only
        </p>
      </div>
    );
  }

  return (
    <div className="mobile-container relative overflow-hidden bg-warehouse">
      <AnimatePresence mode="wait">
        {screen === 'MENU' && (
          <PageTransition transitionKey="menu">
            <MainMenu onNavigate={setScreen} />
          </PageTransition>
        )}
        {/* ... remaining screens ... */}
        {screen === 'NEW_SCAN' && (
          <PageTransition transitionKey="scan">
            <ScanSessionScreen onBack={() => setScreen('MENU')} />
          </PageTransition>
        )}
        {screen === 'HISTORY' && (
          <PageTransition transitionKey="history">
            <HistoryScreen onBack={() => setScreen('MENU')} />
          </PageTransition>
        )}
        {screen === 'ADDRESSES' && (
          <PageTransition transitionKey="addresses">
            <AddressCatalogScreen onBack={() => setScreen('MENU')} />
          </PageTransition>
        )}
        {screen === 'PRODUCTS' && (
          <PageTransition transitionKey="products">
            <ProductCatalogScreen onBack={() => setScreen('MENU')} />
          </PageTransition>
        )}
        {screen === 'SETTINGS' && (
          <PageTransition transitionKey="settings">
            <SettingsScreen onBack={() => setScreen('MENU')} />
          </PageTransition>
        )}
      </AnimatePresence>
    </div>
  );
}

function WarehouseIconLarge() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12 text-[var(--brand-blue)]">
      <path d="M3 21h18" />
      <path d="M3 7v1a3 3 0 0 0 6 0V7m6 0v1a3 3 0 0 0 6 0V7" />
      <path d="M9 7h6" />
      <path d="M21 7V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v3" />
      <path d="M9 11v10" />
      <path d="M15 11v10" />
    </svg>
  );
}
