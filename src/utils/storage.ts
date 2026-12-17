import { CardData } from '../types';

const DB_NAME = 'christmas-english-tree-db';
const DB_VERSION = 1;
const STORE_NAME = 'cards';
const SEEDED_KEY = 'christmas_tree_seeded_v1';

const SAMPLE_CARDS: CardData[] = [
  {
    id: 'sample-1',
    author: 'Emma',
    englishText: 'Merry Christmas and Happy New Year!',
    chineseNote: '聖誕快樂，新年快樂！',
    shape: 'star',
    bgColor: '#FEF9C3',
    accentColor: '#D97706',
    x: 50,
    y: 28,
    createdAt: Date.now() - 300000,
  },
  {
    id: 'sample-2',
    author: 'Leo',
    englishText: 'Ho Ho Ho! Santa is coming to town!',
    chineseNote: '聖誕老公公來囉！',
    shape: 'stocking',
    bgColor: '#FEE2E2',
    accentColor: '#DC2626',
    x: 41,
    y: 44,
    createdAt: Date.now() - 200000,
  },
  {
    id: 'sample-3',
    author: 'Mia',
    englishText: 'Wishing you peace, joy, and love!',
    chineseNote: '祝大家平安喜樂！',
    shape: 'snowflake',
    bgColor: '#E0F2FE',
    accentColor: '#0284C7',
    x: 59,
    y: 47,
    createdAt: Date.now() - 100000,
  },
  {
    id: 'sample-4',
    author: 'Lucas',
    englishText: 'Have a holly, jolly Christmas!',
    chineseNote: '祝你有個開心的聖誕節！',
    shape: 'gingerbread',
    bgColor: '#FDE68A',
    accentColor: '#92400E',
    x: 34,
    y: 62,
    createdAt: Date.now() - 50000,
  },
  {
    id: 'sample-5',
    author: 'Chloe',
    englishText: 'May your days be merry and bright!',
    chineseNote: '願每一天都閃亮快樂！',
    shape: 'bell',
    bgColor: '#FFFDF5',
    accentColor: '#15803D',
    x: 64,
    y: 63,
    createdAt: Date.now() - 20000,
  },
];

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadCards(): Promise<CardData[]> {
  try {
    const db = await openDB();
    const cards = await new Promise<CardData[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as CardData[]) || []);
      req.onerror = () => reject(req.error);
    });

    if (cards.length === 0 && !localStorage.getItem(SEEDED_KEY)) {
      for (const sample of SAMPLE_CARDS) {
        await saveCard(sample);
      }
      localStorage.setItem(SEEDED_KEY, 'true');
      return SAMPLE_CARDS;
    }

    return cards.sort((a, b) => a.createdAt - b.createdAt);
  } catch {
    return SAMPLE_CARDS;
  }
}

export async function saveCard(card: CardData): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(card);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCard(id: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function replaceAllCards(cards: CardData[]): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    for (const c of cards) {
      store.put(c);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  localStorage.setItem(SEEDED_KEY, 'true');
}

export function pickTreeSpot(existing: CardData[]): { x: number; y: number } {
  // Candidate spots inside the Christmas tree triangle
  const candidates = [
    { x: 50, y: 27 },
    { x: 42, y: 37 },
    { x: 58, y: 38 },
    { x: 36, y: 49 },
    { x: 50, y: 48 },
    { x: 64, y: 50 },
    { x: 30, y: 61 },
    { x: 44, y: 60 },
    { x: 56, y: 61 },
    { x: 70, y: 62 },
    { x: 26, y: 71 },
    { x: 39, y: 70 },
    { x: 51, y: 71 },
    { x: 63, y: 70 },
    { x: 74, y: 72 },
  ];

  // Find candidate farthest from existing cards
  let best = candidates[Math.floor(Math.random() * candidates.length)];
  let bestMinDist = -1;

  for (const cand of candidates) {
    let minDist = 999;
    for (const card of existing) {
      const dx = cand.x - card.x;
      const dy = cand.y - card.y;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) minDist = dist;
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      best = cand;
    }
  }

  // Slight organic jitter
  return {
    x: Math.max(22, Math.min(78, best.x + (Math.random() * 4 - 2))),
    y: Math.max(22, Math.min(74, best.y + (Math.random() * 3 - 1.5))),
  };
}
