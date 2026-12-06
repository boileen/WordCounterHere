import { useState } from 'react';
import { toCamel, toSentenceCase, toSlug, toSnake, toTitleCase } from '../engines/textTools';

const actions = [
  { id: 'upper', label: 'UPPERCASE', run: (s:string)=>s.toUpperCase() },
  { id: 'lower', label: 'lowercase', run: (s:string)=>s.toLowerCase() },
  { id: 'title', label: 'Title Case', run: toTitleCase },
  { id: 'sentence', label: 'Sentence case', run: toSentenceCase },
  { id: 'camel', label: 'camelCase', run: toCamel },
  { id: 'snake', label: 'snake_case', run: toSnake },
  { id: 'slug', label: 'kebab-case', run: toSlug },
];

export function CaseConverterPage() {
  const [text, setText] = useState('');
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState('');
  function apply(run:(s:string)=>string) { setOutput(run(text)); setStatus('Converted.'); }
  async function copy() { try { await navigator.clipboard.writeText(output); setStatus('Output copied.'); } catch { setStatus('Could not copy output.'); } }
  return <section className="space-y-6"><div><p className="text-sm text-slate-500 dark:text-slate-400"><a className="hover:underline" href="/">Home</a> / Case Converter</p><h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Case Converter</h1><p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Convert text to different cases. Everything runs locally in your browser.</p></div>
    <div className="flex flex-wrap gap-2">{actions.map(a=><button key={a.id} type="button" onClick={()=>apply(a.run)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800">{a.label}</button>)}
      <button type="button" onClick={()=>{ setText(output); setStatus('Output moved to input.'); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800">Use output as input</button>
      <button type="button" onClick={()=>void copy()} className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-sm text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100">Copy output</button>
      <button type="button" onClick={()=>{ setText(''); setOutput(''); setStatus('Cleared.'); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800">Clear</button>
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <Box><div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold dark:border-slate-700">Input</div><label htmlFor="case-in" className="sr-only">Input text</label><textarea id="case-in" value={text} onChange={e=>setText(e.target.value)} spellCheck={false} placeholder="Type or paste text here..." className="min-h-[280px] w-full resize-y bg-transparent p-4 text-[17px] leading-[1.7] outline-none" /></Box>
      <Box><div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold dark:border-slate-700">Output</div><label htmlFor="case-out" className="sr-only">Output text</label><textarea id="case-out" value={output} readOnly placeholder="Converted text will appear here..." className="min-h-[280px] w-full resize-y bg-transparent p-4 text-[17px] leading-[1.7] outline-none" /></Box>
    </div>
    <p aria-live="polite" className="min-h-6 text-sm text-slate-600 dark:text-slate-300">{status}</p>
  </section>;
}
function Box({children}:{children:any}){return <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">{children}</div>}