import { useMemo, useState } from 'react';
import { countText } from '../engines/counting';
import { makeLorem } from '../engines/textTools';

export function LoremIpsumPage() {
  const [paragraphs, setParagraphs] = useState(3);
  const [sentences, setSentences] = useState(4);
  const [wordsPerSentence, setWordsPerSentence] = useState(10);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState(() => makeLorem({ paragraphs: 3, sentencesPerParagraph: 4, wordsPerSentence: 10, startWithLorem: true }));
  const stats = useMemo(() => countText(output), [output]);
  const [status, setStatus] = useState('');
  function generate() { try { setOutput(makeLorem({ paragraphs, sentencesPerParagraph: sentences, wordsPerSentence, startWithLorem })); setStatus('Generated.'); } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not generate text.'); } }
  async function copy() { try { await navigator.clipboard.writeText(output); setStatus('Copied.'); } catch { setStatus('Could not copy.'); } }
  return <section className="space-y-6"><div><p className="text-sm text-slate-500 dark:text-slate-400"><a className="hover:underline" href="/">Home</a> / Lorem Ipsum Generator</p><h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Lorem Ipsum Generator</h1><p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Generate placeholder text for layouts and drafts. Generated locally in your browser.</p></div>
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 space-y-4"><h2 className="heading font-bold">Settings</h2>
        <Num label="Paragraphs" value={paragraphs} onChange={setParagraphs} />
        <Num label="Sentences per paragraph" value={sentences} onChange={setSentences} />
        <Num label="Words per sentence" value={wordsPerSentence} onChange={setWordsPerSentence} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={startWithLorem} onChange={e=>setStartWithLorem(e.target.checked)} /> Start with “Lorem ipsum”</label>
        <div className="flex flex-wrap gap-2"><button type="button" onClick={generate} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white">Generate</button><button type="button" onClick={()=>void copy()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600">Copy</button></div>
        <p aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">{status}</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"><div className="flex flex-wrap gap-4 border-b border-slate-200 px-4 py-3 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400"><span>{stats.words} words</span><span>{stats.characters} characters</span><span>{stats.paragraphs} paragraphs</span></div><label htmlFor="lorem-out" className="sr-only">Generated text</label><textarea id="lorem-out" value={output} readOnly className="min-h-[360px] w-full resize-y bg-transparent p-4 text-[16px] leading-[1.8] outline-none" /></div>
    </div>
  </section>;
}
function Num({label,value,onChange}:{label:string;value:number;onChange:(n:number)=>void}){return <label className="block text-sm">{label}<input type="number" min={1} max={100} value={value} onChange={e=>onChange(Math.max(1, Math.min(100, Number(e.target.value)||1)))} className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-600" /></label>}
