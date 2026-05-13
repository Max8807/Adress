import React from 'react';
import { ArrowLeft, Database, Trash2, Download, AlertTriangle, Github, Info } from 'lucide-react';
import { storage } from '../services/storageService';

interface SettingsScreenProps {
  onBack: () => void;
}

export default function SettingsScreen({ onBack }: SettingsScreenProps) {
  const handleClearData = () => {
    if (confirm('УВАГА: Це видалить ВСІ локальні дані (товари, адреси, історію). Ви впевнені?')) {
      storage.clearAll();
      window.location.reload();
    }
  };

  const handleExport = () => {
    const data = storage.load();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wms_scanpro_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-deep)]">
      {/* Header */}
      <div className="p-4 bg-[var(--bg-panel)] flex items-center space-x-4 border-b-2 border-[var(--brand-gold)]">
        <button onClick={onBack} className="p-2 bg-[var(--bg-card)] rounded-lg">
          <ArrowLeft className="w-6 h-6 text-[var(--brand-gold)]" />
        </button>
        <h1 className="text-xl font-black italic tracking-tighter">НАЛАШТУВАННЯ СИСТЕМИ</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
         {/* Data Management */}
         <section className="space-y-4">
            <h2 className="text-[10px] font-mono text-[var(--brand-gold)] font-black uppercase tracking-[0.2em] flex items-center">
               <Database className="w-4 h-4 mr-2" /> КЕРУВАННЯ ДАНИМИ
            </h2>
            
            <div className="space-y-3">
               <button 
                 onClick={handleExport}
                 className="industrial-btn-outline w-full justify-between px-6"
               >
                  <span>Експортувати бекап (JSON)</span>
                  <Download className="w-5 h-5" />
               </button>

               <button 
                 onClick={handleClearData}
                 className="industrial-btn-outline w-full justify-between px-6 border-red-500 text-red-500"
               >
                  <span>ОЧИСТИТИ ВСІ ДАНІ</span>
                  <Trash2 className="w-5 h-5" />
               </button>
            </div>
         </section>

         {/* About */}
         <section className="space-y-4">
            <h2 className="text-[10px] font-mono text-[var(--brand-gold)] font-black uppercase tracking-[0.2em] flex items-center">
               <Info className="w-4 h-4 mr-2" /> ПРО ДОДАТОК
            </h2>
            
            <div className="bg-[var(--bg-panel)] p-6 rounded-xl border border-white/5 space-y-4">
               <div>
                  <p className="text-xl font-black italic tracking-tighter text-white">WMS ScanPro</p>
                  <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mt-1">Industrial Edition v2.0</p>
               </div>
               
               <div className="h-px bg-white/5" />
               
               <div className="space-y-2">
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed font-medium">
                     Спеціалізована система для автономного складського обліку. 
                     Працює повністю офлайн, зберігаючи дані у вашому браузері.
                  </p>
                  <p className="text-[10px] text-[var(--brand-gold)] font-mono uppercase tracking-tighter font-black opacity-70">
                     Created by Max Kiw | Built for performance
                  </p>
               </div>
            </div>
         </section>

         <div className="pt-12 text-center">
            <div className="inline-flex items-center space-x-2 text-[var(--text-muted)] opacity-30 hover:opacity-100 transition-opacity">
               <AlertTriangle className="w-4 h-4" />
               <span className="text-[8px] font-mono uppercase tracking-widest">Internal Warehouse Utility</span>
            </div>
         </div>
      </div>
    </div>
  );
}
