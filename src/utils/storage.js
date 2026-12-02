const STORAGE_VERSION = '1.0';
const PREFIX = 'crisisops_ai_';

export const STORAGE_KEYS = {
  VERSION: `${PREFIX}version`,
  SCENARIOS: `${PREFIX}scenarios`,
  RESOURCES: `${PREFIX}resources`,
  ZONES: `${PREFIX}zones`,
  CHECKLIST: `${PREFIX}checklist`,
  EMERGENCY_KIT: `${PREFIX}emergency_kit`,
  REPORTS_LOG: `${PREFIX}reports_log`,
  PREFERENCES: `${PREFIX}preferences`,
};

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch (err) {
    console.warn(`[Storage] Failed to parse key "${key}", using fallback.`, err);
    return fallback;
  }
}

export function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    localStorage.setItem(STORAGE_KEYS.VERSION, STORAGE_VERSION);
    return true;
  } catch (err) {
    console.error(`[Storage] Failed to save key "${key}".`, err);
    return false;
  }
}

export function clearAllAppData() {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
    return true;
  } catch (err) {
    console.error('[Storage] Failed to clear app data.', err);
    return false;
  }
}

export function getStorageStats() {
  let totalBytes = 0;
  Object.values(STORAGE_KEYS).forEach((key) => {
    const val = localStorage.getItem(key);
    if (val) totalBytes += val.length * 2;
  });
  return {
    version: localStorage.getItem(STORAGE_KEYS.VERSION) || STORAGE_VERSION,
    totalKB: (totalBytes / 1024).toFixed(2),
  };
}
