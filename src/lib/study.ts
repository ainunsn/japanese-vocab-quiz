export interface Word {
  kanji: string | null;
  reading: string;
  meaning: string;
  indonesian: string;
  sentence?: string;
  sentenceReading?: string;
  sentenceMeaning?: string;
}
export type Lang = 'en' | 'id';
export interface Question {
  word: Word;
  readings: string[];
  meanings: string[];
  correctReading: string;
  correctMeaning: string;
}

export const ROUND_SIZE = 10;
const KEY = 'n3.learned';

export const idOf = (w: Word) => `${w.kanji}|${w.reading}`;
export const meaningOf = (w: Word, lang: Lang) => (lang === 'id' ? w.indonesian : w.meaning);

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// ---------- storage ----------
export const loadLearned = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
};
export const saveLearned = (ids: string[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked */
  }
};

// ---------- rounds ----------
/** Only words that have kanji take part in this mode. */
export const kanjiWords = (all: Word[]) => all.filter((w) => w.kanji);

/**
 * Pick up to 10 random kanji that are not learned yet.
 * If every kanji is learned, the cycle resets and all kanji are available again.
 */
export function pickRound(all: Word[], learned: string[]): { round: Word[]; reset: boolean } {
  const pool = kanjiWords(all);
  const seen = new Set(learned);
  let fresh = pool.filter((w) => !seen.has(idOf(w)));
  const reset = fresh.length === 0;
  if (reset) fresh = pool;
  return { round: shuffle(fresh).slice(0, ROUND_SIZE), reset };
}

// ---------- quiz ----------
function distractors(values: string[], correct: string, n = 3): string[] {
  const uniq = [...new Set(values)].filter((v) => v && v !== correct);
  // similar length looks more confusable
  const sorted = shuffle(uniq)
    .slice(0, 60)
    .sort((a, b) => Math.abs(a.length - correct.length) - Math.abs(b.length - correct.length));
  return sorted.slice(0, n);
}

export function makeQuestion(w: Word, all: Word[], lang: Lang): Question {
  const others = kanjiWords(all).filter((x) => idOf(x) !== idOf(w));
  const correctMeaning = meaningOf(w, lang);
  return {
    word: w,
    correctReading: w.reading,
    correctMeaning,
    readings: shuffle([
      w.reading,
      ...distractors(
        others.map((x) => x.reading),
        w.reading,
      ),
    ]),
    meanings: shuffle([
      correctMeaning,
      ...distractors(
        others.map((x) => meaningOf(x, lang)),
        correctMeaning,
      ),
    ]),
  };
}

/** both right = 1, one right = 0.5, both wrong = 0 */
export const points = (readingOk: boolean, meaningOk: boolean) => (+readingOk + +meaningOk) / 2;
