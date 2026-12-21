// Brauzerning IndexedDB media xotirasi (rasmlarni localStorage 5MB limitidan tashqarida saqlash)
import { isQuotaExceededError } from './storage';

const DB_NAME = 'gardenkids_media_v1';
const DB_VERSION = 1;
const STORE_NAME = 'images';
export const IDB_IMAGE_PREFIX = 'idb://';

const objectUrlCache = new Map();
let dbPromise = null;

export function isIdbImageRef(value) {
  return typeof value === 'string' && value.startsWith(IDB_IMAGE_PREFIX);
}

function extractIdbId(ref) {
  return ref.slice(IDB_IMAGE_PREFIX.length);
}

export function getCachedImageUrl(ref) {
  if (!ref) return '';
  if (!isIdbImageRef(ref)) return ref;
  return objectUrlCache.get(ref) || '';
}

function supportsIndexedDb() {
  try {
    return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

function openMediaDb() {
  if (!supportsIndexedDb()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
      request.onblocked = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error("Rasmni o'qishda xatolik"));
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl) {
  const [header, base64] = String(dataUrl || '').split(',');
  if (!header || !base64) return null;
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export async function saveImageBlob(blob) {
  const db = await openMediaDb();
  if (!db) {
    // IndexedDB mavjud bo'lmagan cheklangan muhitda siqilgan Data URL ga zaxira qaytish
    try {
      const dataUrl = await blobToDataUrl(blob);
      return { ok: true, ref: dataUrl, url: dataUrl, storage: 'inline' };
    } catch {
      return { ok: false, isQuotaError: false, error: "Rasmni tayyorlab bo'lmadi" };
    }
  }

  const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const ref = `${IDB_IMAGE_PREFIX}${id}`;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put({
        id,
        blob,
        mimeType: blob.type || 'image/jpeg',
        createdAt: Date.now(),
      });

      let settled = false;
      const fail = (err) => {
        if (settled) return;
        settled = true;
        const quota = isQuotaExceededError(err);
        resolve({
          ok: false,
          isQuotaError: quota,
          error: quota
            ? "Brauzer xotirasi to'lgan! Rasm saqlanmadi."
            : "Rasmni brauzer xotirasiga saqlab bo'lmadi.",
        });
      };

      req.onerror = () => fail(req.error);
      tx.onerror = () => fail(tx.error);
      tx.onabort = () => fail(tx.error || { name: 'QuotaExceededError' });
      tx.oncomplete = () => {
        if (settled) return;
        settled = true;
        const url = URL.createObjectURL(blob);
        objectUrlCache.set(ref, url);
        resolve({ ok: true, ref, url, storage: 'indexeddb' });
      };
    } catch (err) {
      const quota = isQuotaExceededError(err);
      resolve({
        ok: false,
        isQuotaError: quota,
        error: quota
          ? "Brauzer xotirasi to'lgan! Rasm saqlanmadi."
          : "Rasmni brauzer xotirasiga saqlab bo'lmadi.",
      });
    }
  });
}

export async function resolveImageBlob(ref) {
  if (!ref) return null;
  if (typeof ref === 'string' && ref.startsWith('data:image/')) {
    return dataUrlToBlob(ref);
  }
  if (!isIdbImageRef(ref)) return null;

  const db = await openMediaDb();
  if (!db) return null;

  const id = extractIdbId(ref);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result?.blob || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function resolveImageUrl(ref) {
  if (!ref) return '';
  if (!isIdbImageRef(ref)) return ref;
  const cached = objectUrlCache.get(ref);
  if (cached) return cached;

  const blob = await resolveImageBlob(ref);
  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(ref, url);
  return url;
}

export async function deleteImageRef(ref) {
  if (!isIdbImageRef(ref)) return;
  const cached = objectUrlCache.get(ref);
  if (cached) {
    URL.revokeObjectURL(cached);
    objectUrlCache.delete(ref);
  }
  const db = await openMediaDb();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(extractIdbId(ref));
  } catch {
    // ignore
  }
}

export async function clearAllMediaImages() {
  objectUrlCache.forEach((url) => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  });
  objectUrlCache.clear();

  const db = await openMediaDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function compressImageFileToBlob(file, maxWidth = 720, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Fayl tanlanmadi'));
      return;
    }
    if (file.type && !file.type.startsWith('image/')) {
      reject(new Error('Faqat rasm faylini yuklash mumkin'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (webpBlob) => {
            if (webpBlob && webpBlob.size > 0) {
              resolve(webpBlob);
              return;
            }
            canvas.toBlob(
              (jpegBlob) => {
                if (jpegBlob) resolve(jpegBlob);
                else reject(new Error("Rasmni siqib bo'lmadi"));
              },
              'image/jpeg',
              quality
            );
          },
          'image/webp',
          quality
        );
      };
      img.onerror = () => reject(new Error("Yaroqsiz rasm fayli"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Rasmni o'qishda xatolik"));
    reader.readAsDataURL(file);
  });
}

export async function saveUploadedImage(file, maxWidth = 720) {
  try {
    const blob = await compressImageFileToBlob(file, maxWidth, 0.8);
    return await saveImageBlob(blob);
  } catch (err) {
    return {
      ok: false,
      isQuotaError: false,
      error: err?.message || "Rasmni yuklab bo'lmadi",
    };
  }
}

export function collectImageRefsFromState(state) {
  const refs = new Set();
  const push = (v) => {
    if (isIdbImageRef(v)) refs.add(v);
  };
  (state?.children?.items || []).forEach((c) => push(c.photo));
  (state?.staff?.items || []).forEach((s) => push(s.photo));
  (state?.gallery?.items || []).forEach((g) => push(g.url));
  (state?.expenses?.items || []).forEach((e) => push(e.receiptImage));
  push(state?.telegram?.defaultPhoto);
  return refs;
}

export async function preloadStateImages(state) {
  const refs = collectImageRefsFromState(state);
  if (refs.size === 0) return;
  await Promise.all(Array.from(refs).map((ref) => resolveImageUrl(ref)));
}

export async function migrateLegacyImagesToIdb(state) {
  if (!supportsIndexedDb()) return null;
  const db = await openMediaDb();
  if (!db) return null;

  let changed = false;
  const patches = {};

  const migrateField = async (val) => {
    if (typeof val !== 'string' || !val.startsWith('data:image/')) return val;
    const blob = dataUrlToBlob(val);
    if (!blob) return val;
    const res = await saveImageBlob(blob);
    if (res.ok && isIdbImageRef(res.ref)) {
      changed = true;
      return res.ref;
    }
    return val;
  };

  if (state?.children?.items?.some((c) => String(c.photo || '').startsWith('data:image/'))) {
    patches.children = {
      ...state.children,
      items: await Promise.all(
        state.children.items.map(async (c) => ({ ...c, photo: await migrateField(c.photo) }))
      ),
    };
  }

  if (state?.staff?.items?.some((s) => String(s.photo || '').startsWith('data:image/'))) {
    patches.staff = {
      ...state.staff,
      items: await Promise.all(
        state.staff.items.map(async (s) => ({ ...s, photo: await migrateField(s.photo) }))
      ),
    };
  }

  if (state?.gallery?.items?.some((g) => String(g.url || '').startsWith('data:image/'))) {
    patches.gallery = {
      ...state.gallery,
      items: await Promise.all(
        state.gallery.items.map(async (g) => ({ ...g, url: await migrateField(g.url) }))
      ),
    };
  }

  if (state?.expenses?.items?.some((e) => String(e.receiptImage || '').startsWith('data:image/'))) {
    patches.expenses = {
      ...state.expenses,
      items: await Promise.all(
        state.expenses.items.map(async (e) => ({
          ...e,
          receiptImage: await migrateField(e.receiptImage),
        }))
      ),
    };
  }

  const hasDataPhotoInHistory = (state?.telegram?.history || []).some(
    (h) => String(h.photo || '').startsWith('data:image/') || isIdbImageRef(h.photo)
  );
  const hasDataDefaultPhoto = String(state?.telegram?.defaultPhoto || '').startsWith('data:image/');

  if (hasDataDefaultPhoto || hasDataPhotoInHistory) {
    const nextDefaultPhoto = await migrateField(state.telegram.defaultPhoto);
    const nextHistory = (state.telegram.history || []).map((h) => ({
      ...h,
      photo: h.photo && /^https?:\/\//i.test(h.photo) ? h.photo : '',
    }));
    if (nextDefaultPhoto !== state.telegram.defaultPhoto || hasDataPhotoInHistory) {
      changed = true;
      patches.telegram = {
        ...state.telegram,
        defaultPhoto: nextDefaultPhoto,
        history: nextHistory,
      };
    }
  }

  return changed ? patches : null;
}
