import { useMemo, useState } from 'react';
import { countText } from '../engines/counting';
import { keywordRows } from '../engines/textTools';

export function KeywordDensityPage() {
  const [text, setText] = useState('');
  const stats = useMemo(() => countText(text), [text]);
  const rows = useMemo(() => keywordRows(text), [text]);
  return <section className="space-y-6"><div><p className="text-sm text-slate-500 dark:text-slate-400"><a className="hover:underline" href="/">Home</a> / Keyword Density Checker</p><h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Keyword Density Checker</h1><p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">See which words appear most often in your text. Counts are calculated locally in your browser.</p></div>
    <div className="grid gap-4 sm:grid-cols-3"><Box><Label>Total words</Label><Value>{stats.words.toLocaleString()}</Value></Box><Box><Label>Unique words</Label><Value>{stats.uniqueWords.toLocaleString()}</Value></Box><Box><Label>Keywords shown</Label><Value>{rows.length}</Value></Box></div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"><label htmlFor="kw-text" className="sr-only">Text to analyze</label><textarea id="kw-text" value={text} onChange={e=>setText(e.target.value)} spellCheck={false} placeholder="Paste your text here..." className="min-h-[340px] w-full resize-y bg-transparent p-4 text-[17px] leading-[1.7] outline-none" /></div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"><h2 className="heading font-bold">Top keywords</h2>{rows.length ? <div className="mt-3 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-slate-200 text-left text-slate-500 dark:border-slate-700 dark:text-slate-400"><th className="py-2 pr-3">Keyword</th><th className="py-2 pr-3">Count</th><th className="py-2">Density</th></tr></thead><tbody>{rows.map(r=><tr key={r.word} className="border-b border-slate-100 dark:border-slate-700"><td className="py-2 pr-3 font-medium">{r.word}</td><td className="py-2 pr-3 tabular-nums">{r.count}</td><td className="py-2 tabular-nums">{r.density.toFixed(2)}%</td></tr>)}</tbody></table></div> : <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Keywords will appear here when you add text.</p>}</div>
    </div>
  </section>;
}
function Box({children}:{children:any}){return <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">{children}</div>}
function Label({children}:{children:any}){return <div className="text-sm text-slate-500 dark:text-slate-400">{children}</div>}
function Value({children}:{children:any}){return <div className="mt-1 text-3xl font-semibold tabular-nums">{children}</div>}