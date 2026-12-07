export interface Word {
  kanji: string | null;
  reading: string;
  meaning: string;
  indonesian: string;
  sentence: string;
  sentenceReading: string;
  sentenceMeaning: string;
}
export type Lang = 'en' | 'id';
export interface Question {
  word: Word;
  readings: string[];
  meanings: string[];
  correctReading: string;
  correctMeaning: string;
}

export const QUIZ_SIZE = 1582;
const KEY = 'n3.remembered';

export const idOf = (w: Word) => `${w.kanji}|${w.reading}`;
export const meaningOf = (w: Word, lang: Lang) => (lang === 'id' ? w.indonesian : w.meaning);
export const kanjiWords = (all: Word[]) => all.filter((w) => w.kanji);

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// ---------- storage ----------
export const loadRemembered = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
};
export const saveRemembered = (ids: string[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked */
  }
};

// ---------- quiz ----------
/** 10 random kanji. By default only the ones you have not remembered yet. */
export function pickQuiz(all: Word[], remembered: string[], includeRemembered: boolean): Word[] {
  const seen = new Set(remembered);
  const pool = kanjiWords(all).filter((w) => includeRemembered || !seen.has(idOf(w)));
  return shuffle(pool).slice(0, QUIZ_SIZE);
}

function distractors(values: string[], correct: string, n = 3): string[] {
  const uniq = [...new Set(values)].filter((v) => v && v !== correct);
  return shuffle(uniq)
    .slice(0, 60)
    .sort((a, b) => Math.abs(a.length - correct.length) - Math.abs(b.length - correct.length))
    .slice(0, n);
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
