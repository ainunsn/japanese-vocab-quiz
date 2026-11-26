export interface Word {
  kanji: string | null;
  reading: string;
  meaning: string;
  indonesian: string;
}
export interface Card {
  ease: number;
  interval: number; // days
  due: number; // ms timestamp
  reps: number;
  lapses: number;
}
export type Field = 'kanji' | 'reading' | 'meaning';
export type Lang = 'en' | 'id';
export interface Question {
  id: string;
  from: Field;
  to: Field;
  prompt: string;
  options: string[];
  correct: string;
}

export const NEW_PER_DAY = 10;
export const MAX_REVIEWS = 30;
const CARDS_KEY = 'n3.cards';
const NEW_KEY = 'n3.new';
const DAY = 86_400_000;

export const idOf = (w: Word) => `${w.kanji ?? ''}|${w.reading}`;
export const val = (w: Word, f: Field, lang: Lang): string => (f === 'meaning' ? (lang === 'id' ? w.indonesian : w.meaning) : (w[f] ?? ''));

// ---------- storage ----------
export const loadCards = (): Record<string, Card> => {
  try {
    return JSON.parse(localStorage.getItem(CARDS_KEY) ?? '{}');
  } catch {
    return {};
  }
};
export const saveCards = (c: Record<string, Card>) => {
  try {
    localStorage.setItem(CARDS_KEY, JSON.stringify(c));
  } catch {
    /* storage full or blocked */
  }
};
const today = () => new Date().toISOString().slice(0, 10);
export const newToday = (): number => {
  try {
    const v = JSON.parse(localStorage.getItem(NEW_KEY) ?? 'null');
    return v?.date === today() ? v.count : 0;
  } catch {
    return 0;
  }
};
export const bumpNew = () => {
  try {
    localStorage.setItem(NEW_KEY, JSON.stringify({ date: today(), count: newToday() + 1 }));
  } catch {
    /* ignore */
  }
};

// ---------- scheduling (simplified SM-2) ----------
export const freshCard = (): Card => ({ ease: 2.5, interval: 0, due: 0, reps: 0, lapses: 0 });

export function grade(c: Card, ok: boolean): Card {
  const now = Date.now();
  if (!ok) {
    return { ...c, ease: Math.max(1.3, c.ease - 0.2), interval: 0, due: now + 10 * 60_000, reps: 0, lapses: c.lapses + 1 };
  }
  const interval = c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.round(c.interval * c.ease);
  return { ...c, ease: Math.min(3, c.ease + 0.05), interval, due: now + interval * DAY, reps: c.reps + 1 };
}

export function counts(words: Word[], cards: Record<string, Card>) {
  const now = Date.now();
  const due = words.filter((w) => (cards[idOf(w)]?.due ?? Infinity) <= now).length;
  const learned = words.filter((w) => (cards[idOf(w)]?.interval ?? 0) >= 21).length;
  const seen = words.filter((w) => cards[idOf(w)]).length;
  return { due: Math.min(due, MAX_REVIEWS), newLeft: Math.max(0, NEW_PER_DAY - newToday()), learned, seen };
}

export function buildQueue(words: Word[], cards: Record<string, Card>): string[] {
  const now = Date.now();
  const due = words
    .filter((w) => (cards[idOf(w)]?.due ?? Infinity) <= now)
    .sort((a, b) => cards[idOf(a)].due - cards[idOf(b)].due)
    .slice(0, MAX_REVIEWS);
  const fresh = words.filter((w) => !cards[idOf(w)]).slice(0, Math.max(0, NEW_PER_DAY - newToday()));
  return [...due, ...fresh].map(idOf);
}

// ---------- question generation ----------
const shuffle = <T>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

export function makeQuestion(w: Word, all: Word[], lang: Lang): Question {
  // Kanji words get tested in every direction so kanji, reading and meaning all stick.
  const pairs: [Field, Field][] = w.kanji
    ? [
        ['kanji', 'meaning'],
        ['kanji', 'reading'],
        ['reading', 'kanji'],
        ['meaning', 'kanji'],
      ]
    : [
        ['reading', 'meaning'],
        ['meaning', 'reading'],
      ];
  const [from, to] = pairs[Math.floor(Math.random() * pairs.length)];
  const correct = val(w, to, lang);
  const self = idOf(w);

  // Prefer distractors of similar length so they look confusable.
  const pool = shuffle(all)
    .filter((x) => idOf(x) !== self && val(x, to, lang) && val(x, to, lang) !== correct)
    .slice(0, 80)
    .sort((a, b) => Math.abs(val(a, to, lang).length - correct.length) - Math.abs(val(b, to, lang).length - correct.length));
  const distractors = [...new Set(pool.map((x) => val(x, to, lang)))].slice(0, 3);

  return { id: self, from, to, prompt: val(w, from, lang), options: shuffle([correct, ...distractors]), correct };
}
