import { useMemo, useState } from 'react';
import vocab from './data/n3.json';
import { type Lang, type Question, type Word, ROUND_SIZE, idOf, kanjiWords, loadLearned, makeQuestion, meaningOf, pickRound, points, saveLearned, shuffle } from './lib/study';

const words = vocab as Word[];
const JP = {
  fontFamily: '"Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif',
  fontWeight: 500,
};
const BTN = 'w-full rounded-xl bg-orange-500 py-4 font-bold text-white hover:bg-orange-600 disabled:bg-stone-300';

type Mode = 'home' | 'study' | 'quiz' | 'result';
interface Result {
  word: Word;
  pts: number;
}

function Options({ title, options, picked, correct, submitted, onPick, jp }: { title: string; options: string[]; picked: string | null; correct: string; submitted: boolean; onPick: (o: string) => void; jp?: boolean }) {
  return (
    <div>
      <div className="mb-2 text-sm text-stone-500">{title}</div>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => {
          const right = submitted && o === correct;
          const wrong = submitted && picked === o && o !== correct;
          const chosen = !submitted && picked === o;
          return (
            <button key={o} disabled={submitted} onClick={() => onPick(o)} style={jp ? JP : undefined} className={`rounded-xl px-3 py-3 text-base ring-1 transition-colors ${right ? 'bg-green-100 ring-green-500' : wrong ? 'bg-red-100 ring-red-400' : chosen ? 'bg-orange-200 ring-orange-500' : 'bg-white ring-orange-200 enabled:hover:bg-orange-100'}`}>
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>('id');
  const [learned, setLearned] = useState<string[]>(loadLearned);
  const [mode, setMode] = useState<Mode>('home');
  const [round, setRound] = useState<Word[]>([]);
  const [order, setOrder] = useState<Word[]>([]);
  const [i, setI] = useState(0);
  const [q, setQ] = useState<Question | null>(null);
  const [pickR, setPickR] = useState<string | null>(null);
  const [pickM, setPickM] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [resetNote, setResetNote] = useState(false);

  const total = useMemo(() => kanjiWords(words).length, []);
  const learnedCount = useMemo(() => {
    const s = new Set(learned);
    return kanjiWords(words).filter((w) => s.has(idOf(w))).length;
  }, [learned]);

  const startStudy = () => {
    const { round: r, reset } = pickRound(words, learned);
    if (reset) {
      setLearned([]);
      saveLearned([]);
    }
    setResetNote(reset);
    setRound(r);
    setI(0);
    setMode('study');
  };

  const loadQuestion = (w: Word) => {
    setQ(makeQuestion(w, words, lang));
    setPickR(null);
    setPickM(null);
    setSubmitted(false);
  };
  const startQuiz = () => {
    const o = shuffle(round);
    setOrder(o);
    setResults([]);
    setI(0);
    loadQuestion(o[0]);
    setMode('quiz');
  };

  const submit = () => {
    if (!q || !pickR || !pickM) return;
    const pts = points(pickR === q.correctReading, pickM === q.correctMeaning);
    setResults((r) => [...r, { word: q.word, pts }]);
    if (pts === 1) {
      const next = [...new Set([...learned, idOf(q.word)])];
      setLearned(next);
      saveLearned(next);
    }
    setSubmitted(true);
  };
  const next = () => {
    if (i + 1 >= order.length) return setMode('result');
    setI(i + 1);
    loadQuestion(order[i + 1]);
  };

  const score = results.reduce((s, r) => s + r.pts, 0);
  const current = round[i];

  return (
    <div className="min-h-screen bg-orange-50 text-stone-900">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 py-6">
        <header className="mb-6 flex items-center justify-between">
          <button onClick={() => setMode('home')} className="text-lg font-bold text-orange-600">
            N3 漢字
          </button>
          {mode !== 'quiz' && (
            <button onClick={() => setLang(lang === 'id' ? 'en' : 'id')} className="rounded-full border border-orange-300 px-3 py-1 text-sm text-orange-700 hover:bg-orange-100">
              {lang === 'id' ? 'Bahasa Indonesia' : 'English'}
            </button>
          )}
        </header>

        {mode === 'home' && (
          <main className="flex flex-1 flex-col justify-center gap-8">
            <div>
              <h1 style={JP} className="text-4xl font-bold">
                漢字を覚えよう
              </h1>
              <p className="mt-2 text-stone-600">Study {ROUND_SIZE} kanji, then take a quiz on them. Kanji you get fully right are set aside until you have learned them all.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-white p-3 ring-1 ring-orange-200">
                <div className="text-2xl font-bold text-orange-600">{learnedCount}</div>
                <div className="text-xs text-stone-500">Learned</div>
              </div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-orange-200">
                <div className="text-2xl font-bold text-orange-600">{total - learnedCount}</div>
                <div className="text-xs text-stone-500">Still to learn</div>
              </div>
            </div>
            <button onClick={startStudy} className={BTN}>
              {total > 0 && learnedCount >= total ? 'Start a new cycle' : 'Study 10 kanji'}
            </button>
          </main>
        )}

        {mode === 'study' && current && (
          <main className="flex flex-1 flex-col gap-5">
            {resetNote && i === 0 && <p className="rounded-lg bg-orange-100 p-3 text-center text-sm text-orange-800">You learned every kanji. A new cycle starts now.</p>}
            <div className="text-center text-sm text-stone-500">
              Study {i + 1} / {round.length}
            </div>
            <div className="rounded-2xl bg-white px-6 py-10 text-center ring-1 ring-orange-200">
              <div style={JP} className="text-7xl">
                {current.kanji}
              </div>
              <div style={JP} className="mt-4 text-md text-orange-600">
                {current.reading}
              </div>
              <div className="mt-4 text-xl">{meaningOf(current, lang)}</div>
              <div className="text-sm text-stone-500">{meaningOf(current, lang === 'id' ? 'en' : 'id')}</div>
              <div>
                <div style={JP} className="mt-4 text-md text-stone-500">
                  {current.sentence}
                </div>
                <div style={JP} className="mt-4 text-md text-stone-500">
                  {current.sentenceReading}
                </div>
                <div className="mt-4 text-md text-stone-500">{current.sentenceMeaning}</div>
              </div>
            </div>
            <div className="mt-auto flex gap-3">
              <button onClick={() => setI(i - 1)} disabled={i === 0} className="w-1/3 rounded-xl py-4 font-bold text-orange-700 ring-1 ring-orange-300 hover:bg-orange-100 disabled:opacity-40">
                Back
              </button>
              {i + 1 < round.length ? (
                <button onClick={() => setI(i + 1)} className={BTN}>
                  Next
                </button>
              ) : (
                <button onClick={startQuiz} className={BTN}>
                  Start quiz
                </button>
              )}
            </div>
          </main>
        )}

        {mode === 'study' && !current && (
          <main className="flex flex-1 flex-col justify-center gap-4 text-center">
            <p>No kanji found in your word list.</p>
            <button onClick={() => setMode('home')} className={BTN}>
              Back
            </button>
          </main>
        )}

        {mode === 'quiz' && q && (
          <main className="flex flex-1 flex-col gap-5">
            <div className="flex justify-between text-sm text-stone-500">
              <span>
                Question {i + 1} / {order.length}
              </span>
              <span>{score} points</span>
            </div>
            <div className="rounded-2xl bg-white py-8 text-center ring-1 ring-orange-200">
              <div style={JP} className="text-7xl">
                {q.word.kanji}
              </div>
            </div>
            <Options title="Reading" options={q.readings} jp picked={pickR} correct={q.correctReading} submitted={submitted} onPick={setPickR} />
            <Options title="Meaning" options={q.meanings} picked={pickM} correct={q.correctMeaning} submitted={submitted} onPick={setPickM} />
            <div className="mt-auto">
              {!submitted ? (
                <button onClick={submit} disabled={!pickR || !pickM} className={BTN}>
                  {pickR && pickM ? 'Check answer' : 'Pick a reading and a meaning'}
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-center font-semibold text-orange-700">{results[results.length - 1]?.pts === 1 ? '+1 point. Set aside as learned.' : results[results.length - 1]?.pts === 0.5 ? '+0.5 point. You will see it again later.' : '0 points. You will see it again later.'}</p>
                  <button onClick={next} className={BTN}>
                    {i + 1 >= order.length ? 'See results' : 'Next'}
                  </button>
                </div>
              )}
            </div>
          </main>
        )}

        {mode === 'result' && (
          <main className="flex flex-1 flex-col gap-5">
            <div className="text-center">
              <div className="text-5xl font-bold text-orange-600">
                {score} / {order.length}
              </div>
              <p className="mt-1 text-stone-600">
                {learnedCount} of {total} kanji learned
              </p>
            </div>
            <ul className="divide-y divide-orange-100 rounded-2xl bg-white ring-1 ring-orange-200">
              {results.map((r) => (
                <li key={idOf(r.word)} className="flex items-center gap-3 px-4 py-3">
                  <span style={JP} className="w-14 text-3xl">
                    {r.word.kanji}
                  </span>
                  <span className="flex-1 text-sm">
                    <span style={JP} className="text-orange-600">
                      {r.word.reading}
                    </span>
                    <br />
                    {meaningOf(r.word, lang)}
                  </span>
                  <span className="font-bold">{r.pts}</span>
                </li>
              ))}
            </ul>
            <button onClick={startStudy} className={BTN}>
              Study next 10
            </button>
          </main>
        )}
      </div>
    </div>
  );
}
