import { useMemo, useState } from 'react';
import { countText } from '../engines/counting';
import { readability } from '../engines/analysis';

export function ReadabilityPage() {
  const [text, setText] = useState('');
  const stats = useMemo(() => countText(text), [text]);
  const r = useMemo(() => readability(text), [text]);
  return <Page title="Readability Checker" desc="Get an approximate English readability score for your text. All processing happens in your browser." path="Readability Checker">
    <div className="grid gap-4 sm:grid-cols-3"><Card label="Score" text={r.score == null ? 'N/A' : String(r.score)} /><Card label="Level" text={r.label} /><Card label="Words" value={stats.words} /></div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Box><label htmlFor="r-text" className="sr-only">Text to analyze</label><textarea id="r-text" value={text} onChange={e=>setText(e.target.value)} spellCheck={false} placeholder="Paste your English text here..." className="min-h-[320px] w-full resize-y bg-transparent p-4 text-[17px] leading-[1.7] outline-none" /></Box>
      <Box className="p-4"><h2 className="heading font-bold">About this score</h2><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{r.note}</p><dl className="mt-4 space-y-2 text-sm"><Row k="Sentences" v={stats.sentences} /><Row k="Words" v={stats.words} /><Row k="Unique words" v={stats.uniqueWords} /></dl><p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Readability formulas are estimates and work best for English prose.</p></Box>
    </div>
  </Page>;
}
function Page({title,desc,path,children}:{title:string;desc:string;path:string;children:any}){return <section className="space-y-6"><div><p className="text-sm text-slate-500 dark:text-slate-400"><a className="hover:underline" href="/">Home</a> / {path}</p><h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1><p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">{desc}</p></div>{children}</section>}
function Box({children,className=''}:{children:any;className?:string}){return <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 ${className}`}>{children}</div>}
function Card({label,value,text}:{label:string;value?:number;text?:string}){return <Box className="p-4"><div className="text-sm text-slate-500 dark:text-slate-400">{label}</div><div className="mt-1 text-3xl font-semibold tabular-nums">{text ?? (value??0).toLocaleString()}</div></Box>}
function Row({k,v}:{k:string;v:number}){return <div className="flex justify-between gap-4 border-b border-slate-100 py-1 dark:border-slate-700"><dt className="text-slate-500 dark:text-slate-400">{k}</dt><dd className="tabular-nums">{v.toLocaleString()}</dd></div>}
