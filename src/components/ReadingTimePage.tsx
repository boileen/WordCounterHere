import { useMemo, useState } from 'react';
import { countText } from '../engines/counting';
import { formatDuration, readingTimeMinutes } from '../engines/analysis';

export function ReadingTimePage() {
  const [text, setText] = useState('');
  const [wpm, setWpm] = useState(250);
  const [spm, setSpm] = useState(130);
  const stats = useMemo(() => countText(text), [text]);
  return <section className="space-y-6"><div><p className="text-sm text-slate-500 dark:text-slate-400"><a className="hover:underline" href="/">Home</a> / Reading Time Calculator</p><h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Reading Time Calculator</h1><p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Estimate reading and speaking time from your text. Results are estimates.</p></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Box><Label>Words</Label><Val>{stats.words.toLocaleString()}</Val></Box><Box><Label>Reading time</Label><Val>{formatDuration(readingTimeMinutes(stats.words, wpm))}</Val></Box><Box><Label>Speaking time</Label><Val>{formatDuration(readingTimeMinutes(stats.words, spm))}</Val></Box><Box><Label>Characters</Label><Val>{stats.characters.toLocaleString()}</Val></Box></div>
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <Box className="p-4 space-y-4"><h2 className="heading font-bold">Settings</h2><label className="block text-sm">Reading speed (words per minute)<input type="number" min={1} value={wpm} onChange={e=>setWpm(Math.max(1, Number(e.target.value)||1))} className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-600" /></label><label className="block text-sm">Speaking speed (words per minute)<input type="number" min={1} value={spm} onChange={e=>setSpm(Math.max(1, Number(e.target.value)||1))} className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-600" /></label><p className="text-xs text-slate-500 dark:text-slate-400">Actual times vary by content and delivery.</p></Box>
      <Box><label htmlFor="rt-text" className="sr-only">Text to measure</label><textarea id="rt-text" value={text} onChange={e=>setText(e.target.value)} spellCheck={false} placeholder="Paste your text here..." className="min-h-[320px] w-full resize-y bg-transparent p-4 text-[17px] leading-[1.7] outline-none" /></Box>
    </div>
  </section>;
}
function Box({children,className=''}:{children:any;className?:string}){return <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 ${className}`}>{children}</div>}
function Label({children}:{children:any}){return <div className="text-sm text-slate-500 dark:text-slate-400">{children}</div>}
function Val({children}:{children:any}){return <div className="mt-1 text-2xl font-semibold tabular-nums">{children}</div>}
