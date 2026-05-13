import { Product, Location, ScanSession, AppState } from '../types';

const STORAGE_KEY = 'wms_scanpro_save';

const defaultState: AppState = {
  products: [],
  locations: [],
  sessions: []
};

export const storage = {
  load: (): AppState => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return defaultState;
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to parse storage data', e);
      return defaultState;
    }
  },

  save: (state: AppState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  // Products
  getProducts: () => storage.load().products,
  saveProducts: (products: Product[]) => {
    const state = storage.load();
    // Unique by EAN
    const existingMap = new Map(state.products.map(p => [p.ean, p]));
    products.forEach(p => existingMap.set(p.ean, p));
    state.products = Array.from(existingMap.values());
    storage.save(state);
  },

  getProductByEan: (ean: string) => {
    const products = storage.getProducts();
    return products.find(p => p.ean === ean);
  },

  updateProduct: (updatedProduct: Product) => {
    const state = storage.load();
    const index = state.products.findIndex(p => p.ean === updatedProduct.ean);
    if (index !== -1) {
      state.products[index] = updatedProduct;
      storage.save(state);
    }
  },

  // Locations
  getLocations: () => storage.load().locations,
  saveLocations: (locations: Location[]) => {
    const state = storage.load();
    const existingMap = new Map(state.locations.map(l => [l.code, l]));
    locations.forEach(l => existingMap.set(l.code, l));
    state.locations = Array.from(existingMap.values());
    storage.save(state);
  },

  getLocationByCode: (code: string) => {
    const locations = storage.getLocations();
    return locations.find(l => l.code === code);
  },

  // Sessions
  getSessions: () => storage.load().sessions,
  addSession: (session: ScanSession) => {
    const state = storage.load();
    state.sessions.unshift(session); // Newest first
    storage.save(state);
  },

  clearAll: () => {
    storage.save(defaultState);
  }
};
