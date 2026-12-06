import { useMemo, useState } from 'react';
import { countText } from '../engines/counting';

export function CharacterCounterPage() {
  const [text, setText] = useState('');
  const [limit, setLimit] = useState(280);
  const stats = useMemo(() => countText(text), [text]);
  const remaining = limit - stats.characters;
  const over = remaining < 0;
  const pct = limit > 0 ? Math.min(100, Math.round((stats.characters / limit) * 100)) : 0;

  return (
    <section className="space-y-6" aria-labelledby="title">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400"><a className="hover:underline" href="/">Home</a> / Character Counter</p>
        <h1 id="title" className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Character Counter</h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Count characters, spaces and more. Counts update locally in your browser.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Card label="Characters" value={stats.characters} />
        <Card label="No spaces" value={stats.charactersWithoutWhitespace} />
        <Card label="Words" value={stats.words} />
        <Card label="Letters" value={stats.letters} />
        <Card label="Digits" value={stats.digits} />
        <Card label={over ? 'Over limit' : 'Remaining'} value={Math.abs(remaining)} tone={over ? 'bad' : 'good'} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900">Text to count</div>
        <label htmlFor="cc-editor" className="sr-only">Text to count</label>
        <textarea id="cc-editor" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} placeholder="Type or paste your text here..." className="min-h-[420px] w-full resize-y bg-transparent p-5 text-[17px] leading-[1.7] dark:text-slate-50" />
        <div className="border-t border-slate-200 px-4 py-3 text-sm text-slate-500 dark:border-slate-700">{stats.characters.toLocaleString()} characters · {stats.words.toLocaleString()} words · {stats.utf8Bytes.toLocaleString()} UTF-8 bytes</div>
      </div>
      <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="heading mb-3 text-base font-bold">Character limit tracker</h2>
        <div className="mb-4 flex flex-wrap items-end gap-4">
          <label className="text-sm font-medium">Character limit <input type="number" min={1} value={limit} onChange={(e) => setLimit(Math.max(1, Number(e.target.value) || 1))} className="mt-1 block w-36 rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-600" /></label>
          <div className="min-w-[180px] flex-1">
            <div className="mb-1 flex justify-between text-sm text-slate-500 dark:text-slate-400"><span>Limit used</span><span>{pct}%</span></div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700"><div className={`h-2 rounded-full ${over ? 'bg-red-600' : 'bg-indigo-600'}`} style={{ width: `${pct}%` }} /></div>
          </div>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{over ? `${Math.abs(remaining)} over limit` : `${remaining} remaining`}</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="heading text-base font-bold">Details</h2>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Characters', stats.characters], ['Characters without spaces', stats.charactersWithoutWhitespace], ['Words', stats.words],
            ['Letters', stats.letters], ['Digits', stats.digits], ['UTF-8 bytes', stats.utf8Bytes],
            ['Code points', stats.codePoints], ['UTF-16 units', stats.utf16Units], ['Paragraphs', stats.paragraphs],
          ].map(([label, value]) => <div key={String(label)} className="flex justify-between gap-4 border-b border-slate-100 py-1 dark:border-slate-700"><dt className="text-slate-500 dark:text-slate-400">{label}</dt><dd className="tabular-nums">{Number(value).toLocaleString()}</dd></div>)}
        </dl>
      </div>
      </div>
      </div>
    </section>
  );
}

function Card({ label, value, tone }: { label: string; value: number; tone?: 'good' | 'bad' }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"><div className="text-sm text-slate-500 dark:text-slate-400">{label}</div><div className={`mt-1 text-3xl font-semibold tabular-nums ${tone === 'bad' ? 'text-red-700 dark:text-red-300' : 'text-slate-900 dark:text-slate-50'}`}>{value.toLocaleString()}</div></div>;
}
