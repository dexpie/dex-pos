import Dexie, { Table } from 'dexie';

export interface Product {
  id?: number;
  name: string;
  price: number;
  stock: number;
  barcode?: string;
  category?: string;
  createdAt: Date;
}

export interface TransactionItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Transaction {
  id?: number;
  date: Date;
  total: number;
  items: TransactionItem[];
  paymentMethod: 'cash' | 'qris';
}

export interface StoreProfile {
  id?: number;
  storeName: string;
  address: string;
  phone: string;
  cashierName: string;
}

export interface AppConfig {
  id?: number;
  licenseKey: string;
  isActivated: boolean;
  pinHash: string;
  activatedAt: Date;
}

export class DexPosDB extends Dexie {
  products!: Table<Product>;
  transactions!: Table<Transaction>;
  storeProfile!: Table<StoreProfile>;
  appConfig!: Table<AppConfig>;

  constructor() {
    super('DexPosDB');
    this.version(2).stores({
      products: '++id, name, barcode, category',
      transactions: '++id, date',
      storeProfile: '++id',
      appConfig: '++id'
    });
  }
}

export const db = new DexPosDB();

export function resetDatabase() {
  return db.transaction('rw', db.products, db.transactions, async () => {
    await Promise.all(db.tables.map(table => table.clear()));
  });
}

// Helper functions
export async function getStoreProfile(): Promise<StoreProfile | undefined> {
  return await db.storeProfile.toCollection().first();
}

export async function getAppConfig(): Promise<AppConfig | undefined> {
  return await db.appConfig.toCollection().first();
}

export async function isAppActivated(): Promise<boolean> {
  const config = await getAppConfig();
  return config?.isActivated ?? false;
}

export async function isSetupComplete(): Promise<boolean> {
  const profile = await getStoreProfile();
  return !!profile?.storeName;
}

export async function isPinSet(): Promise<boolean> {
  const config = await getAppConfig();
  return !!config?.pinHash;
}

// Simple hash for PIN (not cryptographically secure, but OK for local use)
export function hashPin(pin: string): string {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString();
}
