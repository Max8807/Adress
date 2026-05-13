import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  writeBatch,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Product, Location, ScanSession } from '../types';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId);

const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => auth.signOut();

// Error handler helper
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Data Services
export const firebaseService = {
  // Connection check
  testConnection: async () => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
      if(error instanceof Error && error.message.includes('the client is offline')) {
        console.error("Please check your Firebase configuration.");
      }
    }
  },

  // Products
  subscribeProducts: (callback: (products: Product[]) => void) => {
    return onSnapshot(collection(db, 'products'), (snapshot) => {
      const products = snapshot.docs.map(d => d.data() as Product);
      callback(products);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'products'));
  },

  saveProducts: async (products: Product[]) => {
    const batch = writeBatch(db);
    products.forEach(p => {
      const ref = doc(db, 'products', p.ean);
      batch.set(ref, p);
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  },

  updateProduct: async (product: Product) => {
    try {
      await setDoc(doc(db, 'products', product.ean), product);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${product.ean}`);
    }
  },

  // Locations
  subscribeLocations: (callback: (locations: Location[]) => void) => {
    return onSnapshot(collection(db, 'locations'), (snapshot) => {
      const locations = snapshot.docs.map(d => d.data() as Location);
      callback(locations);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'locations'));
  },

  saveLocations: async (locations: Location[]) => {
    const batch = writeBatch(db);
    locations.forEach(l => {
      const ref = doc(db, 'locations', l.code);
      batch.set(ref, l);
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'locations');
    }
  },

  // Sessions
  subscribeSessions: (callback: (sessions: ScanSession[]) => void) => {
    const q = query(collection(db, 'sessions'), orderBy('timestamp', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const sessions = snapshot.docs.map(d => d.data() as ScanSession);
      callback(sessions);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'sessions'));
  },

  addSession: async (session: ScanSession) => {
    try {
      await setDoc(doc(db, 'sessions', session.id), session);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `sessions/${session.id}`);
    }
  },

  deleteSession: async (id: string) => {
    try {
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'sessions', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `sessions/${id}`);
    }
  },

  deleteLocation: async (code: string) => {
    try {
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'locations', code));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `locations/${code}`);
    }
  }
};
