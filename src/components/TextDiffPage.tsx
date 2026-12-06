import { useMemo, useState } from 'react';
import { diffWords, MAX_DIFF_CELLS, MAX_DIFF_TOKENS } from '../engines/textTools';

export function TextDiffPage() {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const aTokens = a.match(/\S+|\s+/g)?.length ?? 0;
  const bTokens = b.match(/\S+|\s+/g)?.length ?? 0;
  const tooLarge = aTokens + bTokens > MAX_DIFF_TOKENS || (aTokens + 1) * (bTokens + 1) > MAX_DIFF_CELLS;
  const parts = useMemo(() => tooLarge ? [] : diffWords(a, b), [a, b, tooLarge]);
  const added = parts.filter(p=>p.type==='add').map(p=>p.value).join(' ').trim().split(/\s+/).filter(Boolean).length;
  const removed = parts.filter(p=>p.type==='remove').map(p=>p.value).join(' ').trim().split(/\s+/).filter(Boolean).length;
  return <section className="space-y-6"><div><p className="text-sm text-slate-500 dark:text-slate-400"><a className="hover:underline" href="/">Home</a> / Text Diff Checker</p><h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Text Diff Checker</h1><p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Compare two texts and see what changed. Comparison runs locally in your browser.</p></div>
    <div className="grid gap-4 sm:grid-cols-2"><Stat label="Words added" value={b||a?added:0} /><Stat label="Words removed" value={b||a?removed:0} /></div>
    <div className="grid gap-6 lg:grid-cols-2">
      <Box><div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold dark:border-slate-700">Original</div><label htmlFor="diff-a" className="sr-only">Original text</label><textarea id="diff-a" value={a} onChange={e=>setA(e.target.value)} spellCheck={false} placeholder="Original text..." className="min-h-[240px] w-full resize-y bg-transparent p-4 text-[16px] leading-[1.7] outline-none" /></Box>
      <Box><div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold dark:border-slate-700">Changed</div><label htmlFor="diff-b" className="sr-only">Changed text</label><textarea id="diff-b" value={b} onChange={e=>setB(e.target.value)} spellCheck={false} placeholder="Changed text..." className="min-h-[240px] w-full resize-y bg-transparent p-4 text-[16px] leading-[1.7] outline-none" /></Box>
    </div>
    <Box className="p-4"><h2 className="heading font-bold">Difference</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Removed text is struck through and added text is underlined.</p>{tooLarge && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">These texts are too large for this comparison. Please shorten them.</p>}
      <div className="mt-4 min-h-[120px] whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-[16px] leading-[1.8] dark:bg-slate-900" aria-label="Diff result">
        {parts.length ? parts.map((p,i)=> p.type==='same' ? <span key={i}>{p.value}</span> : p.type==='add' ? <ins key={i} className="bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200">{p.value}</ins> : <del key={i} className="bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200">{p.value}</del>) : <span className="text-slate-400">The comparison will appear here.</span>}
      </div>
    </Box>
  </section>;
}
function Box({children,className=''}:{children:any;className?:string}){return <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 ${className}`}>{children}</div>}
function Stat({label,value}:{label:string;value:number}){return <Box className="p-4"><div className="text-sm text-slate-500 dark:text-slate-400">{label}</div><div className="mt-1 text-3xl font-semibold tabular-nums">{value.toLocaleString()}</div></Box>}
