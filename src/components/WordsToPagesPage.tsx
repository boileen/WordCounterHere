import { useMemo, useState } from 'react';
import { countText } from '../engines/counting';

export function WordsToPagesPage() {
  const [text, setText] = useState('');
  const [wordsPerPage, setWordsPerPage] = useState(275);
  const stats = useMemo(() => countText(text), [text]);
  const pages = wordsPerPage > 0 ? stats.words / wordsPerPage : 0;
  return <section className="space-y-6"><div><p className="text-sm text-slate-500 dark:text-slate-400"><a className="hover:underline" href="/">Home</a> / Words to Pages</p><h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Words to Pages</h1><p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Estimate how many pages your text may fill. This is an estimate, not an exact layout result.</p></div>
    <div className="grid gap-4 sm:grid-cols-3"><Box><Label>Words</Label><Val>{stats.words.toLocaleString()}</Val></Box><Box><Label>Estimated pages</Label><Val>{pages ? pages.toFixed(2) : '0'}</Val></Box><Box><Label>Words per page</Label><div className="mt-2"><input type="number" min={1} value={wordsPerPage} onChange={e=>setWordsPerPage(Math.max(1, Number(e.target.value)||1))} className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-600" /></div></Box></div>
    <Box><label htmlFor="wtp-text" className="sr-only">Text to estimate</label><textarea id="wtp-text" value={text} onChange={e=>setText(e.target.value)} spellCheck={false} placeholder="Paste your text here, or type to count words..." className="min-h-[300px] w-full resize-y bg-transparent p-4 text-[17px] leading-[1.7] outline-none" /></Box>
    <p className="text-sm text-slate-500 dark:text-slate-400">Actual pages vary by font, spacing, margins and formatting.</p>
  </section>;
}
function Box({children}:{children:any}){return <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">{children}</div>}
function Label({children}:{children:any}){return <div className="text-sm text-slate-500 dark:text-slate-400">{children}</div>}
function Val({children}:{children:any}){return <div className="mt-1 text-3xl font-semibold tabular-nums">{children}</div>}