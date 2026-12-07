import { useMemo, useState } from 'react';
import vocab from '../data/n3.json';
import { type Lang, type Question, type Word, QUIZ_SIZE, idOf, kanjiWords, loadRemembered, makeQuestion, meaningOf, pickQuiz, points, saveRemembered } from '../lib/quiz';
import Layout from '../components/Layout';

const words = vocab as Word[];
const JP = {
  fontFamily: '"Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif',
  fontWeight: 500,
};
const BTN = 'w-full rounded-xl bg-orange-500 py-4 font-bold text-white hover:bg-orange-600 disabled:bg-stone-300';

type Mode = 'home' | 'quiz' | 'result';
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
  const [remembered, setRemembered] = useState<string[]>(loadRemembered);
  const [includeAll, setIncludeAll] = useState(false);
  const [mode, setMode] = useState<Mode>('home');
  const [order, setOrder] = useState<Word[]>([]);
  const [i, setI] = useState(0);
  const [q, setQ] = useState<Question | null>(null);
  const [pickR, setPickR] = useState<string | null>(null);
  const [pickM, setPickM] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<Result[]>([]);

  const total = useMemo(() => kanjiWords(words).length, []);
  const rememberedCount = useMemo(() => {
    const s = new Set(remembered);
    return kanjiWords(words).filter((w) => s.has(idOf(w))).length;
  }, [remembered]);
  const left = total - rememberedCount;
  const canStart = includeAll ? total > 0 : left > 0;

  const loadQuestion = (w: Word) => {
    setQ(makeQuestion(w, words, lang));
    setPickR(null);
    setPickM(null);
    setSubmitted(false);
  };
  const start = () => {
    const o = pickQuiz(words, remembered, includeAll);
    if (!o.length) return;
    setOrder(o);
    setResults([]);
    setI(0);
    loadQuestion(o[0]);
    setMode('quiz');
  };

  const submit = () => {
    if (!q || !pickR || !pickM) return;
    const pts = points(pickR === q.correctReading, pickM === q.correctMeaning);
    const id = idOf(q.word);
    // both right -> remembered. Anything less -> not remembered (matters when re-testing known kanji)
    const next = pts === 1 ? [...new Set([...remembered, id])] : remembered.filter((x) => x !== id);
    setRemembered(next);
    saveRemembered(next);
    setResults((r) => [...r, { word: q.word, pts }]);
    setSubmitted(true);
  };
  const next = () => {
    if (i + 1 >= order.length) return setMode('result');
    setI(i + 1);
    loadQuestion(order[i + 1]);
  };
  const resetProgress = () => {
    if (!window.confirm('Reset all remembered kanji?')) return;
    setRemembered([]);
    saveRemembered([]);
  };

  const score = results.reduce((s, r) => s + r.pts, 0);
  const last = results[results.length - 1];

  return (
    <Layout>
      <header className="mb-6 flex items-center justify-between">
        <button onClick={() => setMode('home')} className="text-lg font-bold text-orange-600">
          N3 漢字
        </button>
      </header>

      {mode === 'home' && (
        <main className="flex flex-1 flex-col justify-center gap-7">
          <div>
            <h1 style={JP} className="text-4xl">
              漢字クイズ
            </h1>
            <p className="mt-2 text-stone-600">Guess the reading and the meaning. Get both right and the kanji is saved as remembered.</p>
          </div>

          <div className="rounded-2xl bg-white p-5 ring-1 ring-orange-200">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-4xl font-bold text-orange-600">{rememberedCount}</div>
                <div className="text-sm text-stone-500">of {total} kanji remembered</div>
              </div>
              <div className="text-right text-sm text-stone-500">{left} left</div>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-orange-100">
              <div className="h-full bg-orange-500 transition-all" style={{ width: `${total ? (rememberedCount / total) * 100 : 0}%` }} />
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm text-stone-700">
            <input type="checkbox" checked={includeAll} onChange={(e) => setIncludeAll(e.target.checked)} className="h-4 w-4 accent-orange-500" />
            Also re-test kanji I already remembered
          </label>

          <div className="space-y-3">
            <button onClick={start} disabled={!canStart} className={BTN}>
              Start review
            </button>
            {!canStart && <p className="text-center text-sm text-orange-700">You remembered every kanji. Tick the box above to re-test them.</p>}
            <button onClick={resetProgress} className="w-full text-sm text-stone-400 hover:text-red-500">
              Reset progress
            </button>
          </div>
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
              <div className="flex justify-between gap-4">
                <button onClick={next} className="w-full rounded-xl bg-red-500 py-4 font-bold text-white hover:bg-red-600 disabled:bg-stone-300">
                  Next
                </button>
                <button onClick={submit} disabled={!pickR || !pickM} className={BTN}>
                  {pickR && pickM ? 'Check answer' : 'Answer'}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-center font-semibold text-orange-700">{last?.pts === 1 ? '+1 point. Saved as remembered.' : last?.pts === 0.5 ? '+0.5 point. Not remembered yet.' : '0 points. Not remembered yet.'}</p>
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
              {rememberedCount} of {total} kanji remembered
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
          <button onClick={start} disabled={!canStart} className={BTN}>
            Next quiz
          </button>
          <button onClick={() => setMode('home')} className="text-sm text-stone-500 hover:text-orange-600">
            Back to home
          </button>
        </main>
      )}
    </Layout>
  );
}
