import type {
  AspectRatioMode,
  DoodleStroke,
  ImageAdjustments,
  LayoutId,
  OverlayId,
  PlacedSticker,
  SlotCropOffset,
} from "./presets";
import type { CustomFrameOverride } from "./renderer";

export interface SavedStripSettings {
  layoutId: LayoutId;
  aspectMode: AspectRatioMode;
  filterId: string;
  frameId: string;
  customBg: CustomFrameOverride | null;
  caption: string;
  fontId: string;
  showDate: boolean;
  stickers: PlacedSticker[];
  doodleStrokes: DoodleStroke[];
  adjustments: ImageAdjustments;
  overlayId: OverlayId;
  customOverlayUrl: string | null;
  cropOffsets: SlotCropOffset[];
}

export interface SavedStripItem {
  id: string;
  dataUrl: string;
  createdAt: string;
  layoutName: string;
  /** Optional raw photos & editor settings for re-editing saved strips */
  photos?: string[];
  settings?: SavedStripSettings;
}

const DB_NAME = "atelierbooth_db";
const STORE_NAME = "strips";
const DB_VERSION = 1;
const LEGACY_LOCAL_KEY = "atelierbooth_history_v1";
const MAX_SAVED_STRIPS = 24;

let memoryFallback: SavedStripItem[] = [];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open error"));
  });
}

async function migrateLegacyLocalStorage(): Promise<SavedStripItem[]> {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LEGACY_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [];
    localStorage.removeItem(LEGACY_LOCAL_KEY);
    return parsed as SavedStripItem[];
  } catch {
    return [];
  }
}

export async function listSavedStrips(): Promise<SavedStripItem[]> {
  try {
    const db = await openDatabase();
    const legacy = await migrateLegacyLocalStorage();
    if (legacy.length > 0) {
      for (const item of legacy) {
        await saveStripRecord(item);
      }
    }

    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedStripItem[]).sort((a, b) =>
          b.id.localeCompare(a.id)
        );
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return memoryFallback;
  }
}

export async function saveStripRecord(
  record: SavedStripItem
): Promise<SavedStripItem[]> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    const all = await listSavedStrips();
    if (all.length > MAX_SAVED_STRIPS) {
      const stale = all.slice(MAX_SAVED_STRIPS);
      await Promise.all(stale.map((item) => deleteStripRecord(item.id)));
      return all.slice(0, MAX_SAVED_STRIPS);
    }
    return all;
  } catch {
    memoryFallback = [
      record,
      ...memoryFallback.filter((i) => i.id !== record.id),
    ].slice(0, MAX_SAVED_STRIPS);
    return memoryFallback;
  }
}

export async function deleteStripRecord(
  id: string
): Promise<SavedStripItem[]> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return await listSavedStrips();
  } catch {
    memoryFallback = memoryFallback.filter((i) => i.id !== id);
    return memoryFallback;
  }
}

export async function clearSavedStrips(): Promise<SavedStripItem[]> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return [];
  } catch {
    memoryFallback = [];
    return [];
  }
}
