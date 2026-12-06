import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { countText } from '../engines/counting';
import { formatDuration, readingTimeMinutes, readability, topKeywords } from '../engines/analysis';
import { downloadText, readTextFile } from '../services/files';
import { clearDraft, draftStorageAvailable, hasDraftConsent, loadDraft, saveDraft, setDraftConsent } from '../services/storage';
import { releasedTools } from '../registry/tools';
import { findMatches, replaceMatches } from '../engines/findReplace';

const MAX_CHARS = 100000;
const SAMPLE = `Clear writing begins with clear thinking. When every sentence has a distinct purpose, readers move effortlessly from one idea to the next.

Most online word counters treat writing as a disposable transaction: paste your draft, glance at a number, and hope nothing behind the scenes logs your work. WordCounterHere takes a different approach. Every count, every readability score, and every keyword insight is calculated right here in your browser.

Your words never leave your device. There is no server upload, no account requirement, and no hidden copy stored somewhere else. Just fast, private writing tools built for people who care about their craft.`;

export function Workspace({ focus, setFocus }: { focus: boolean; setFocus: (value: boolean) => void }) {
  const initial = loadDraft();
  const [text, setText] = useState(initial?.text ?? '');
  const [selection, setSelection] = useState('');
  const [savedAt, setSavedAt] = useState<string | null>(initial?.savedAt ?? null);
  const [consent, setConsent] = useState(hasDraftConsent());
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [goalType, setGoalType] = useState<'minimum' | 'target' | 'maximum'>('target');
  const [goal, setGoal] = useState(500);
  const [showFind, setShowFind] = useState(false);
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [matchIndex, setMatchIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [editorFont, setEditorFont] = useState('sans');
  const [fontSize, setFontSize] = useState(17);
  const [lineHeight, setLineHeight] = useState(1.7);
  const [readingSpeed, setReadingSpeed] = useState(250);
  const [speakingSpeed, setSpeakingSpeed] = useState(130);
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const history = useRef<string[]>([initial?.text ?? '']);
  const historyIndex = useRef(0);
  const pendingTimer = useRef<number | null>(null);
  const revision = useRef(0);

  const stats = useMemo(() => countText(text), [text]);
  const selectedStats = useMemo(() => (selection ? countText(selection) : null), [selection]);
  const read = formatDuration(readingTimeMinutes(stats.words, readingSpeed));
  const speak = formatDuration(readingTimeMinutes(stats.words, speakingSpeed));
  const matches = useMemo(() => showFind ? findMatches(text, query, caseSensitive, wholeWord) : [], [text, query, caseSensitive, wholeWord, showFind]);
  const currentMatch = matches.length ? Math.min(matchIndex, matches.length - 1) : 0;
  const readScore = useMemo(() => readability(text), [text]);
  const keywords = useMemo(() => topKeywords(text, 6), [text]);
  const progress = goal > 0 ? Math.min(100, Math.round((stats.words / goal) * 100)) : 0;
  const remaining = goal - stats.words;
  const goalStatus = goalType === 'minimum' ? (stats.words >= goal ? 'Minimum reached' : `${remaining.toLocaleString()} words to go`) : goalType === 'maximum' ? (stats.words > goal ? `${Math.abs(remaining).toLocaleString()} over limit` : `${remaining.toLocaleString()} under limit`) : (stats.words === goal ? 'Target reached' : `${Math.abs(remaining).toLocaleString()} ${remaining > 0 ? 'remaining' : 'over target'}`);

  useEffect(() => { if (!consent) return; const id = window.setTimeout(() => { try { saveDraft(text); setSavedAt(new Date().toISOString()); } catch { setError('Could not save the local draft in this browser.'); } }, 400); return () => window.clearTimeout(id); }, [text, consent]);
  useEffect(() => { if (!focus) return; const onEscape = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setFocus(false); }; window.addEventListener('keydown', onEscape); return () => window.removeEventListener('keydown', onEscape); }, [focus, setFocus]);
  useEffect(() => () => { if (pendingTimer.current) window.clearTimeout(pendingTimer.current); }, []);

  function pushHistory(next: string) { if (pendingTimer.current) window.clearTimeout(pendingTimer.current); pendingTimer.current = null; const current = history.current[historyIndex.current]; if (next === current) return; history.current = history.current.slice(0, historyIndex.current + 1); history.current.push(next); if (history.current.length > 150) history.current.shift(); else historyIndex.current++; }
  function scheduleHistory(next: string) { if (pendingTimer.current) window.clearTimeout(pendingTimer.current); pendingTimer.current = window.setTimeout(() => pushHistory(next), 500); }
  function updateText(next: string, immediate = false) { if (next !== text) revision.current++; if (immediate && pendingTimer.current) pushHistory(text); setText(next); setStatus(''); setError(''); if (immediate) pushHistory(next); else scheduleHistory(next); }
  function undo() { if (pendingTimer.current) { window.clearTimeout(pendingTimer.current); pendingTimer.current = null; pushHistory(text); } if (historyIndex.current <= 0) return; historyIndex.current--; revision.current++; setText(history.current[historyIndex.current]); setSelection(''); setStatus('Undo applied.'); }
  function redo() { if (pendingTimer.current) { window.clearTimeout(pendingTimer.current); pendingTimer.current = null; pushHistory(text); } if (historyIndex.current >= history.current.length - 1) return; historyIndex.current++; revision.current++; setText(history.current[historyIndex.current]); setSelection(''); setStatus('Redo applied.'); }
  function onSelect() { const el = areaRef.current; if (!el) return; setSelection(el.value.slice(el.selectionStart, el.selectionEnd)); }
  function goToMatch(index: number) {
    if (!matches.length) return;
    const next = (index + matches.length) % matches.length;
    setMatchIndex(next);
    const match = matches[next];
    areaRef.current?.focus();
    areaRef.current?.setSelectionRange(match.start, match.end);
    setSelection(text.slice(match.start, match.end));
  }
  function replaceCurrent() {
    if (!matches.length) return;
    const match = matches[currentMatch];
    updateText(replaceMatches(text, [match], replacement), true);
    setMatchIndex(0);
    setSelection('');
    setStatus('Replaced one match.');
  }
  function replaceAll() {
    if (!matches.length) return;
    updateText(replaceMatches(text, matches, replacement), true);
    setMatchIndex(0);
    setSelection('');
    setStatus(`Replaced ${matches.length} matches.`);
  }
  function toggleFocus() {
    const start = areaRef.current?.selectionStart ?? 0;
    const end = areaRef.current?.selectionEnd ?? 0;
    setFocus(!focus);
    requestAnimationFrame(() => { areaRef.current?.focus(); areaRef.current?.setSelectionRange(start, end); });
  }
  function changeCase(mode: 'upper' | 'lower') {
    const editor = areaRef.current;
    const start = editor?.selectionStart ?? 0;
    const end = editor?.selectionEnd ?? 0;
    const hasSelection = start !== end;
    const original = hasSelection ? text.slice(start, end) : text;
    const result = mode === 'upper' ? original.toLocaleUpperCase() : original.toLocaleLowerCase();
    updateText(hasSelection ? text.slice(0, start) + result + text.slice(end) : result, true);
    requestAnimationFrame(() => { editor?.focus(); if (hasSelection) editor?.setSelectionRange(start, start + result.length); });
    setSelection(hasSelection ? result : '');
    setStatus(`${hasSelection ? 'Selected text' : 'Document'} converted to ${mode === 'upper' ? 'uppercase' : 'lowercase'}.`);
  }
  async function handleImport(file: File | undefined) { if (!file) return; const startedAt = revision.current; setError(''); try { const next = await readTextFile(file); if (revision.current !== startedAt) { setError('Text changed while the file was loading. Import cancelled; please try again.'); return; } if (next.length > MAX_CHARS && !window.confirm(`This file is ${next.length.toLocaleString()} characters. Loading very large files may be slow. Load it anyway?`)) return; if (text && !window.confirm('Replace the current text with this file?')) return; updateText(next, true); setStatus(`Loaded ${file.name}.`); } catch (e) { setError(e instanceof Error ? e.message : 'Could not read the file.'); } finally { if (fileRef.current) fileRef.current.value = ''; } }
  async function copy() { try { await navigator.clipboard.writeText(text); setStatus('Text copied.'); } catch { setError('Could not copy text. Your browser may block clipboard access.'); } }
  async function paste() { const startedAt = revision.current; const start = areaRef.current?.selectionStart ?? text.length; const end = areaRef.current?.selectionEnd ?? text.length; try { const next = await navigator.clipboard.readText(); if (revision.current !== startedAt) { setError('Text changed while reading the clipboard. Paste cancelled; please try again.'); return; } if (next) { updateText(text.slice(0, start) + next + text.slice(end), true); setSelection(''); requestAnimationFrame(() => { areaRef.current?.focus(); areaRef.current?.setSelectionRange(start + next.length, start + next.length); }); setStatus('Text pasted.'); } } catch { setError('Could not read from clipboard. Use your keyboard to paste.'); } }
  function clear() { if (text && !window.confirm('Clear the editor? You can use Undo to restore the previous text.')) return; updateText('', true); setSelection(''); setStatus('Editor cleared.'); }
  function toggleConsent() { if (!draftStorageAvailable()) { setError('Local draft storage is not available in this browser.'); return; } const next = !consent; if (next) { if (!window.confirm('Save this draft in this browser on this device? It stays local and can be removed at any time.')) return; setDraftConsent(true); setConsent(true); saveDraft(text); setSavedAt(new Date().toISOString()); setStatus('Local draft saving is on.'); } else { setDraftConsent(false); setConsent(false); clearDraft(); setSavedAt(null); setStatus('Local draft saving is off and the saved draft was removed.'); } }
  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) { const mod = e.ctrlKey || e.metaKey; if (!mod || e.altKey) return; const key = e.key.toLowerCase(); if (key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } if (key === 'y' || (key === 'z' && e.shiftKey)) { e.preventDefault(); redo(); } }

  const goalPanel = <Panel title="Writing goal">
    <div className="flex flex-wrap gap-2">{(['minimum','target','maximum'] as const).map((t) => <button key={t} type="button" onClick={()=>setGoalType(t)} aria-pressed={goalType===t} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${goalType===t ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200'}`}>{t}</button>)}</div>
    <label className="mt-4 block text-sm">Goal words <input type="number" min={1} value={goal} onChange={(e) => setGoal(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-600" /></label>
    <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-slate-700" role="progressbar" aria-label="Writing goal progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><div className="h-2 rounded-full bg-indigo-600" style={{ width: `${progress}%` }} /></div>
    <div className="mt-2 flex items-center justify-between gap-3 text-sm"><span className="text-slate-600 dark:text-slate-300">{stats.words.toLocaleString()} / {goal.toLocaleString()} words</span><span className="font-medium text-indigo-700 dark:text-indigo-300">{progress}%</span></div>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{goalStatus}</p>
  </Panel>;

  return (
    <section aria-labelledby="workspace-title" className="space-y-3 sm:space-y-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div><h1 id="workspace-title" className="heading text-[26px] font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-[34px]">Word Counter &amp; Text Analyzer</h1>
        <p className="mt-1 hidden max-w-2xl text-[15px] leading-6 text-slate-600 sm:block dark:text-slate-300">Count words, characters, sentences, and paragraphs while discovering insights about your writing.</p></div>
        <span className="hidden self-start rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">✓ Processing in your browser</span>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 sm:hidden dark:border-indigo-800 dark:bg-indigo-950" aria-label="Live counts">
        <div><div className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Words</div><div className="heading text-2xl font-bold tabular-nums">{stats.words.toLocaleString()}</div></div>
        <div><div className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Characters</div><div className="heading text-2xl font-bold tabular-nums">{stats.characters.toLocaleString()}</div></div>
      </div>
      <div className="hidden w-full max-w-6xl gap-2 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:gap-3">
        <Stat label="Words" value={stats.words} accent />
        <Stat label="Characters" value={stats.characters} />
        <Stat label="No spaces" value={stats.charactersWithoutWhitespace} />
        <Stat label="Sentences" value={stats.sentences} />
        <Stat label="Paragraphs" value={stats.paragraphs} />
        <Stat label="Reading time" text={read} />
      </div>

      <div className={`grid gap-6 ${focus ? '' : 'lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]'}`}>
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 p-2 sm:gap-2 sm:p-3 dark:border-slate-700">
              <input ref={fileRef} type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" className="sr-only" aria-label="Import a text file" onChange={(e) => void handleImport(e.target.files?.[0])} />
              <Action onClick={() => void paste()}>Paste</Action>
              <Action onClick={() => fileRef.current?.click()}>Import</Action>
              <Action onClick={undo}>Undo</Action>
              <Action onClick={redo}>Redo</Action>
              <Action onClick={clear}>Clear</Action>
              <Action onClick={toggleFocus} pressed={focus}>{focus ? 'Exit focus' : 'Focus'}</Action>
              <Action onClick={() => void copy()}>Copy</Action>
              <details className="relative">
                <summary className="cursor-pointer list-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">More actions <span aria-hidden="true">⌄</span></summary>
                <div onClick={(event) => { if ((event.target as HTMLElement).closest('button')) event.currentTarget.closest('details')?.removeAttribute('open'); }} className="absolute left-0 top-full z-10 mt-1 flex w-48 flex-col gap-1 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                  <Action onClick={() => { if (!text || window.confirm('Replace the current text with sample text?')) updateText(SAMPLE, true); }}>Sample</Action>
                  <Action onClick={() => changeCase('upper')}>Uppercase</Action>
                  <Action onClick={() => changeCase('lower')}>Lowercase</Action>
                  <Action onClick={() => setShowFind(!showFind)} pressed={showFind}>Find &amp; replace</Action>
                  <Action onClick={() => setShowSettings(!showSettings)} pressed={showSettings}>Settings</Action>
                  <Action onClick={() => downloadText('text.txt', text)}>Download TXT</Action>
                </div>
              </details>
            </div>
            {showFind && <section aria-label="Find and replace" className="space-y-3 border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Find<input value={query} onChange={(event) => { setQuery(event.target.value); setMatchIndex(0); }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" /></label><label className="text-sm">Replace with<input value={replacement} onChange={(event) => setReplacement(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" /></label></div>
              <div className="flex flex-wrap items-center gap-3 text-sm"><label><input type="checkbox" checked={caseSensitive} onChange={(event) => { setCaseSensitive(event.target.checked); setMatchIndex(0); }} /> Match case</label><label><input type="checkbox" checked={wholeWord} onChange={(event) => { setWholeWord(event.target.checked); setMatchIndex(0); }} /> Whole word</label><span aria-live="polite">{matches.length} {matches.length === 1 ? 'match' : 'matches'}{matches.length ? ` · ${currentMatch + 1} selected` : ''}</span></div>
              <div className="flex flex-wrap gap-2"><Action onClick={() => goToMatch(currentMatch - 1)}>Previous match</Action><Action onClick={() => goToMatch(currentMatch + 1)}>Next match</Action><Action onClick={replaceCurrent}>Replace one</Action><Action onClick={replaceAll}>Replace all</Action><Action onClick={() => setShowFind(false)}>Close find</Action></div>
            </section>}
            {showSettings && <section aria-label="Editor settings" className="grid gap-3 border-b border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-700 dark:bg-slate-900">
              <label>Font<select value={editorFont} onChange={(event) => setEditorFont(event.target.value)} className="settings-input"><option value="sans">Sans serif</option><option value="serif">Serif</option><option value="mono">Monospace</option></select></label>
              <label>Font size (px)<input type="number" min="12" max="32" value={fontSize} onChange={(event) => setFontSize(Math.min(32, Math.max(12, Number(event.target.value) || 12)))} className="settings-input" /></label>
              <label>Line spacing<select value={lineHeight} onChange={(event) => setLineHeight(Number(event.target.value))} className="settings-input"><option value="1.4">Compact</option><option value="1.7">Comfortable</option><option value="2">Relaxed</option></select></label>
              <label>Reading speed (words/min)<input type="number" min="1" max="2000" value={readingSpeed} onChange={(event) => setReadingSpeed(Math.min(2000, Math.max(1, Number(event.target.value) || 1)))} className="settings-input" /></label>
              <label>Speaking speed (words/min)<input type="number" min="1" max="2000" value={speakingSpeed} onChange={(event) => setSpeakingSpeed(Math.min(2000, Math.max(1, Number(event.target.value) || 1)))} className="settings-input" /></label>
              <p className="self-end text-slate-500 dark:text-slate-400">Settings last for this session. Local draft saving is controlled below the editor.</p>
            </section>}
            <label htmlFor="editor" className="sr-only">Writing editor</label>
            <textarea id="editor" ref={areaRef} value={text} onChange={(e) => updateText(e.target.value)} onSelect={onSelect} onKeyUp={onSelect} onMouseUp={onSelect} onKeyDown={onKeyDown} spellCheck={false} style={{ fontFamily: editorFont === 'serif' ? 'Georgia, serif' : editorFont === 'mono' ? 'monospace' : 'inherit', fontSize, lineHeight }} placeholder="Start typing, paste your text, or import a document..." className="min-h-[320px] w-full resize-y bg-transparent p-4 text-slate-900 placeholder:text-slate-400 sm:min-h-[420px] sm:p-5 dark:text-slate-50" />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <div className="flex flex-wrap gap-x-4 gap-y-1"><span>{stats.words.toLocaleString()} words</span><span>{stats.characters.toLocaleString()} characters</span><span>{stats.lines.toLocaleString()} lines</span><span>{selectedStats ? `Selection: ${selectedStats.words} words, ${selectedStats.characters} chars` : 'No selection'}</span></div>
              <button type="button" className="font-medium text-indigo-700 hover:underline dark:text-indigo-300" onClick={toggleConsent}>{consent ? 'Local draft: on' : 'Local draft: off'}</button>
            </div>
          </div>
          <details className="rounded-xl border border-slate-200 bg-white p-4 sm:hidden dark:border-slate-700 dark:bg-slate-800"><summary className="cursor-pointer text-sm font-semibold">More statistics</summary><dl className="mt-3 space-y-2 text-sm"><Row k="Characters without whitespace" v={stats.charactersWithoutWhitespace.toLocaleString()} /><Row k="Sentences" v={stats.sentences.toLocaleString()} /><Row k="Paragraphs" v={stats.paragraphs.toLocaleString()} /><Row k="Reading time" v={read} /></dl></details>
          <div className="min-h-6 text-sm" aria-live="polite">
            {error ? <p className="text-red-700 dark:text-red-300">{error}</p> : status ? <p className="text-slate-600 dark:text-slate-300">{status}</p> : null}
            {consent && savedAt ? <p className="text-slate-500 dark:text-slate-400">Draft saved locally at {new Date(savedAt).toLocaleTimeString()}.</p> : <p className="text-slate-500 dark:text-slate-400">Drafts are not saved unless you turn local draft saving on.</p>}
          </div>
          {!focus && goalPanel}
        </div>

        {!focus && <div className="space-y-4">
          <Panel title="Text details">
            <dl className="grid grid-cols-2 gap-x-4 text-sm"><Row k="Words" v={stats.words.toLocaleString()} /><Row k="Unique words" v={stats.uniqueWords.toLocaleString()} /><Row k="Letters" v={stats.letters.toLocaleString()} /><Row k="Digits" v={stats.digits.toLocaleString()} /><Row k="Lines" v={stats.lines.toLocaleString()} /><Row k="Paragraphs" v={stats.paragraphs.toLocaleString()} /></dl>
          </Panel>
          <Panel title="Writing insights">
            <dl className="space-y-2 text-sm"><Row k="Reading time" v={read} /><Row k="Speaking time" v={speak} /><Row k="Unique words" v={stats.uniqueWords.toLocaleString()} /><Row k="Paragraphs" v={stats.paragraphs.toLocaleString()} /><Row k="Letters" v={stats.letters.toLocaleString()} /><Row k="Digits" v={stats.digits.toLocaleString()} /></dl>
          </Panel>

          <Panel title="Reading & speaking time">
            <div className="grid grid-cols-2 gap-2"><div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900"><p className="text-xs text-slate-500 dark:text-slate-400">Reading (est.)</p><p className="mt-1 font-semibold">{read}</p><p className="text-xs text-slate-500">{readingSpeed} wpm</p></div><div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900"><p className="text-xs text-slate-500 dark:text-slate-400">Speaking (est.)</p><p className="mt-1 font-semibold">{speak}</p><p className="text-xs text-slate-500">{speakingSpeed} wpm</p></div></div>
          </Panel>

          <Panel title="Readability analysis">
            <div className="flex items-end gap-3"><p className="text-3xl font-semibold">{readScore.score ?? 'N/A'}</p><p className="pb-1 text-sm text-slate-600 dark:text-slate-300">{readScore.label}</p></div>
            <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-700"><div className="h-2 rounded-full bg-indigo-600" style={{ width: `${readScore.score == null ? 0 : Math.max(0, Math.min(100, readScore.score))}%` }} /></div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{readScore.note}</p>
          </Panel>

          <Panel title="Keyword density">
            {keywords.length ? <ul className="space-y-2 text-sm">{keywords.map((k) => { const pct = stats.words ? (k.count / stats.words) * 100 : 0; return <li key={k.word}><div className="flex justify-between gap-3"><span className="font-medium">{k.word}</span><span className="tabular-nums text-slate-500 dark:text-slate-400">{k.count} · {pct.toFixed(1)}%</span></div><div className="mt-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700"><div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${k.count / keywords[0].count * 100}%` }} /></div></li>; })}</ul> : <p className="text-sm text-slate-500 dark:text-slate-400">Keywords will appear as you write.</p>}
          </Panel>

        </div>}
      </div>
      {!focus && <section className="border-t border-slate-200 pt-8 dark:border-slate-700" aria-labelledby="more-tools-heading">
        <h2 id="more-tools-heading" className="heading text-2xl font-bold">More tools for better writing</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Focused utilities for formatting, comparing, and measuring text locally.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{releasedTools.filter((tool) => tool.id !== 'word-counter').map((tool) => <a key={tool.id} href={tool.path} className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800"><span className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300" aria-hidden="true">↗</span><span className="heading font-semibold">{tool.title}</span></a>)}</div>
      </section>}
      {!focus && <section className="border-t border-slate-200 pt-8 dark:border-slate-700" aria-labelledby="guide-heading"><h2 id="guide-heading" className="heading text-2xl font-bold">How to use the word counter</h2><ol className="mt-4 grid gap-4 text-sm text-slate-600 sm:grid-cols-3 dark:text-slate-300"><li><strong>1. Add text.</strong> Type, paste, or open a local TXT or Markdown file.</li><li><strong>2. Review counts.</strong> See your statistics and estimates update as you write.</li><li><strong>3. Save your work.</strong> Copy or download your text when you are ready.</li></ol></section>}
    </section>
  );
}

function Stat({ label, value, text, accent }: { label: string; value?: number; text?: string; accent?: boolean }) {
  return <div className={`min-w-0 rounded-lg border bg-white px-3 py-2.5 dark:bg-slate-800 ${accent ? 'border-indigo-200 dark:border-indigo-400' : 'border-slate-200 dark:border-slate-700'}`}><div className={`text-xs font-medium ${accent ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'}`}>{label}</div><div className={`heading mt-1 break-words text-xl font-semibold leading-tight tabular-nums sm:text-2xl ${accent ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-900 dark:text-slate-50'}`}>{text ?? (value ?? 0).toLocaleString()}</div></div>;
}
function Panel({ title, children }: { title: string; children: ReactNode }) { return <details open className="group overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"><summary className="heading flex cursor-pointer list-none items-center justify-between px-4 py-3 text-base font-bold text-slate-900 hover:bg-slate-50 dark:text-slate-50 dark:hover:bg-slate-700"><span>{title}</span><span aria-hidden="true" className="text-slate-400 group-open:rotate-180">⌄</span></summary><div className="border-t border-slate-200 p-4 dark:border-slate-700">{children}</div></details>; }
function Row({ k, v }: { k: string; v: string }) { return <div className="flex justify-between gap-4 border-b border-slate-100 py-1 last:border-0 dark:border-slate-700"><dt className="text-slate-500 dark:text-slate-400">{k}</dt><dd className="font-medium tabular-nums">{v}</dd></div>; }
function Action({ onClick, children, pressed }: { onClick: () => void; children: ReactNode; pressed?: boolean }) { return <button type="button" aria-pressed={pressed} onClick={onClick} className={`rounded-lg border px-3 py-2 text-sm font-medium ${pressed ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'}`}>{children}</button>; }
