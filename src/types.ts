export type AppScreen = 'MENU' | 'NEW_SCAN' | 'HISTORY' | 'ADDRESSES' | 'PRODUCTS' | 'SETTINGS';

export interface Product {
  ean: string;
  partNumber: string;
  name: string;
  category?: string;
  imageUrl?: string;
}

export interface Location {
  code: string;
  name: string;
}

export interface ScanItem {
  ean: string;
  partNumber: string;
  name: string;
  quantity: number;
  comment?: string;
  timestamp: string;
}

export interface ScanSession {
  id: string;
  locationCode: string;
  locationName: string;
  timestamp: string;
  items: ScanItem[];
  isCompleted: boolean;
}

export interface AppState {
  products: Product[];
  locations: Location[];
  sessions: ScanSession[];
}
