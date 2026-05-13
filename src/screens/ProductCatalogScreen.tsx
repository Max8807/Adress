import React, { useState, useEffect } from 'react';
import { ArrowLeft, Search, Upload, Trash2, Box, Info, Image as ImageIcon, Plus } from 'lucide-react';
import { firebaseService } from '../services/firebaseService';
import { Product } from '../types';
import * as XLSX from 'xlsx';

interface ProductCatalogScreenProps {
  onBack: () => void;
}

export default function ProductCatalogScreen({ onBack }: ProductCatalogScreenProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    const unsubscribe = firebaseService.subscribeProducts(setProducts);
    return () => unsubscribe();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const cleanData = data.map(row => {
          // Robust header matching
          const ean = row['Штрих-код'] || row.EAN || row['EAN-13'] || row['Barcode'] || row['Штрихкод'];
          const sku = row['Артикул'] || row.PartNumber || row['Партномер'] || row['SKU'];
          const name = row['Назва'] || row.Name || row['Найменування'] || row['Product Name'];
          const category = row['Категорія'] || row.Category || row['Категория'];
          const imageUrl = row['Посилання на фото'] || row.ImageUrl || row['Link to photo'];

          return {
            ean: String(ean || '').trim(),
            partNumber: String(sku || '').trim(),
            name: String(name || 'Unknown').trim(),
            category: category ? String(category).trim() : undefined,
            imageUrl: imageUrl ? String(imageUrl).trim() : undefined
          };
        }).filter(p => p.ean && p.partNumber);

        if (cleanData.length === 0) {
          throw new Error('No valid products found in Excel. Check columns: EAN, PartNumber, Name.');
        }

        await firebaseService.saveProducts(cleanData);
        alert(`Успішно імпортовано ${cleanData.length} товарів!`);
      } catch (err) {
        console.error(err);
        alert(err instanceof Error ? err.message : 'Помилка імпорту Excel');
      } finally {
        setIsImporting(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleImageUpload = async (product: Product, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const base64 = evt.target?.result as string;
      const updatedProduct = { ...product, imageUrl: base64 };
      await firebaseService.updateProduct(updatedProduct);
    };
    reader.readAsDataURL(file);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.partNumber.toLowerCase().includes(search.toLowerCase()) ||
    p.ean.includes(search)
  );

  return (
    <div className="flex flex-col h-full bg-[var(--bg-deep)]">
      {/* Header */}
      <div className="p-4 bg-[var(--bg-panel)] flex items-center justify-between border-b-2 border-[var(--brand-blue)]">
        <div className="flex items-center space-x-4">
          <button onClick={onBack} className="p-2 bg-[var(--bg-panel)] rounded-lg border border-white/10">
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <h1 className="text-xl font-black italic tracking-tighter">КАТАЛОГ ТОВАРІВ</h1>
        </div>
        
        <label className="cursor-pointer p-2 bg-[var(--bg-glass)] rounded-lg border border-white/10">
          <Upload className="w-6 h-6 text-[var(--brand-blue)]" />
          <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleFileUpload} />
        </label>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ПОШУК ЗА НАЗВОЮ / ПАРТНОМЕРОМ..."
            className="w-full bg-[var(--bg-panel)] border border-white/5 h-14 pl-12 pr-4 text-white font-bold tracking-tight focus:border-[var(--brand-blue)] outline-none rounded-xl"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {isImporting ? (
          <div className="h-full flex flex-col items-center justify-center space-y-4">
             <div className="w-12 h-12 border-4 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin glow-blue" />
             <span className="text-[var(--brand-blue)] font-black animate-pulse">ОБРОБКА ФАЙЛУ...</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-4">
             <Box className="w-16 h-16" />
             <p className="font-mono text-xs uppercase font-black">НЕМАЄ ТОВАРІВ</p>
          </div>
        ) : (
          filteredProducts.map((product, index) => (
            <div key={`${product.ean}-${index}`} className="industrial-card flex items-center space-x-4">
               {/* Product Image Section */}
               <div className="relative w-20 h-20 flex-shrink-0 bg-white/5 rounded-lg border border-white/10 overflow-hidden flex items-center justify-center group">
                  {product.imageUrl ? (
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-white/20" />
                  )}
                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                     <Plus className="w-6 h-6 text-white" />
                     <input 
                       type="file" 
                       className="hidden" 
                       accept="image/*" 
                       onChange={(e) => handleImageUpload(product, e)} 
                     />
                  </label>
               </div>

               <div className="flex-1 flex flex-col justify-center min-w-0">
                  <div className="flex justify-between items-start">
                    <span className="text-xl font-black italic tracking-tighter truncate">{product.partNumber}</span>
                    {product.category && (
                      <span className="text-[8px] font-mono bg-[var(--brand-blue)]/20 text-[var(--brand-blue)] px-2 py-0.5 rounded tracking-widest uppercase">
                        {product.category}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase mt-0.5 leading-tight line-clamp-1">{product.name}</span>
                  <span className="text-[10px] font-mono text-[var(--brand-blue)]/60 mt-1">EAN: {product.ean}</span>
               </div>
            </div>
          ))
        )}
      </div>

      {/* Counter */}
      <div className="p-4 bg-[var(--bg-panel)] border-t border-white/5 text-center">
         <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-widest font-black">Усього в базі даних: {products.length} SKU</span>
      </div>
    </div>
  );
}
