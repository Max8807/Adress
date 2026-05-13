import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Plus, Trash2, Scan, Upload } from 'lucide-react';
import { firebaseService } from '../services/firebaseService';
import { Location } from '../types';
import Scanner from '../components/common/Scanner';
import { Html5QrcodeSupportedFormats } from 'html5-qrcode';

interface AddressCatalogScreenProps {
  onBack: () => void;
}

export default function AddressCatalogScreen({ onBack }: AddressCatalogScreenProps) {
  const [locations, setLocations] = useState<Location[]>([]);
  const [showScanner, setShowScanner] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');

  useEffect(() => {
    const unsubscribe = firebaseService.subscribeLocations(setLocations);
    return () => unsubscribe();
  }, []);

  const addLocation = async (code: string, name?: string) => {
    const newLoc: Location = { code, name: name || code };
    await firebaseService.saveLocations([newLoc]);
    setShowScanner(false);
  };

  const removeLocation = async (code: string) => {
    if (confirm('Видалити адресу?')) {
      await firebaseService.deleteLocation(code);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-deep)]">
      {/* Header */}
      <div className="p-4 bg-[var(--bg-panel)] flex items-center space-x-4 border-b-2 border-[var(--brand-gold)]">
        <button onClick={onBack} className="p-2 bg-[var(--bg-card)] rounded-lg">
          <ArrowLeft className="w-6 h-6 text-[var(--brand-gold)]" />
        </button>
        <h1 className="text-xl font-black italic tracking-tighter">КАТАЛОГ АДРЕС</h1>
      </div>

      {/* Add Section */}
      <div className="p-4 space-y-3">
         <div className="grid grid-cols-2 gap-2">
            <input 
              placeholder="КОД (CODE_128)" 
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              className="bg-[var(--bg-panel)] border-2 border-white/5 px-4 h-12 text-white font-mono uppercase"
            />
            <input 
              placeholder="НАЗВА / ОПИС" 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="bg-[var(--bg-panel)] border-2 border-white/5 px-4 h-12 text-white font-bold"
            />
         </div>
         <div className="flex space-x-2">
            <button 
              onClick={() => { if(newCode) addLocation(newCode, newName); setNewCode(''); setNewName(''); }}
              className="industrial-btn flex-1 space-x-2"
            >
               <Plus className="w-5 h-5" />
               <span>ДОДАТИ ВРУЧНУ</span>
            </button>
            <button 
              onClick={() => setShowScanner(true)}
              className="industrial-btn-outline w-16"
            >
               <Scan className="w-6 h-6" />
            </button>
         </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {locations.length === 0 ? (
          <div className="py-20 text-center opacity-20">
             <MapPin className="w-16 h-16 mx-auto mb-4" />
             <p className="font-mono text-xs uppercase font-black">АДРЕСИ ВІДСУТНІ</p>
          </div>
        ) : (
          locations.map(loc => (
            <div key={loc.code} className="industrial-card flex items-center justify-between">
               <div className="flex flex-col">
                  <span className="text-lg font-black italic tracking-tight uppercase">{loc.name}</span>
                  <span className="text-[10px] font-mono text-[var(--brand-gold)] uppercase opacity-60">ID: {loc.code}</span>
               </div>
               <button onClick={() => removeLocation(loc.code)} className="p-2 text-red-500/50 hover:text-red-500">
                  <Trash2 className="w-5 h-5" />
               </button>
            </div>
          ))
        )}
      </div>

      {showScanner && (
        <Scanner 
          title="СКАНУВАННЯ КОДУ АДРЕСИ"
          onScan={addLocation}
          onClose={() => setShowScanner(false)}
          formats={[Html5QrcodeSupportedFormats.CODE_128]}
        />
      )}
    </div>
  );
}
