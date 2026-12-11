import { useEffect, useRef, useState } from 'react';
import { Workspace } from './components/Workspace';
import { CharacterCounterPage } from './components/CharacterCounterPage';
import { ReadabilityPage } from './components/ReadabilityPage';
import { KeywordDensityPage } from './components/KeywordDensityPage';
import { CaseConverterPage } from './components/CaseConverterPage';
import { TextDiffPage } from './components/TextDiffPage';
import { WordsToPagesPage } from './components/WordsToPagesPage';
import { ReadingTimePage } from './components/ReadingTimePage';
import { LoremIpsumPage } from './components/LoremIpsumPage';
import { BlogArticle, BlogIndex } from './components/Blog';
import { ContactPage, SitePage } from './components/SitePages';
import { PrivacyChoices } from './components/PrivacyChoices';
import { releasedTools } from './registry/tools';

const toolGroups = [
  { title: 'Counting Tools', ids: ['word-counter', 'character-counter'] },
  { title: 'Writing & Analysis', ids: ['readability', 'keywords'] },
  { title: 'Text Editing', ids: ['case', 'diff'] },
  { title: 'Writing Calculators', ids: ['pages', 'reading-time'] },
  { title: 'Text Generators', ids: ['lorem'] },
];

function ToolNavigation() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpenMenu(null);
    }
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || !openMenu) return;
      event.preventDefault();
      const button = nav.current?.querySelector<HTMLButtonElement>(`[aria-controls="menu-${openMenu}"]`);
      setOpenMenu(null);
      button?.focus();
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown); };
  }, [openMenu]);

  return <nav ref={nav} aria-label="Available tools" className="hidden items-center gap-1 text-sm font-medium lg:flex">
    {toolGroups.map((group, index) => {
      const menuId = String(index);
      const isOpen = openMenu === menuId;
      return <div key={group.title} className="relative">
        <button type="button" aria-expanded={isOpen} aria-controls={`menu-${menuId}`} onClick={() => setOpenMenu(isOpen ? null : menuId)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-300">
          {group.title}
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 transition-transform duration-150 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
        </button>
        {isOpen && <div id={`menu-${menuId}`} className="absolute left-0 top-full z-20 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          {releasedTools.filter((tool) => group.ids.includes(tool.id)).map((tool) => <a key={tool.id} onClick={() => setOpenMenu(null)} className="block rounded-lg px-3 py-2 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-slate-700 dark:hover:text-indigo-300" href={tool.path}>{tool.title}</a>)}
        </div>}
      </div>;
    })}
    <a href="/blog/" className="rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-300">Blog</a>
  </nav>;
}

function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) { setOpen(false); setOpenGroup(null); }
    }
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setOpen(false);
      setOpenGroup(null);
      toggle.current?.focus();
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown); };
  }, [open]);

  return <div ref={container} className="lg:hidden">
    <button ref={toggle} type="button" aria-label={open ? 'Close tool menu' : 'Open tool menu'} aria-expanded={open} aria-controls="mobile-tool-navigation" onClick={() => { setOpen(!open); setOpenGroup(null); }} className="header-button h-10 w-10 p-0">
      {open ? <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg> : <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>}
    </button>
    {open && <nav id="mobile-tool-navigation" aria-label="Mobile tools" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-slate-700 dark:bg-slate-800">
      {toolGroups.map((group, index) => {
        const expanded = openGroup === group.title;
        return <div key={group.title} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
          <button type="button" aria-expanded={expanded} aria-controls={`mobile-group-${index}`} onClick={() => setOpenGroup(expanded ? null : group.title)} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-indigo-300">
            {group.title}<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 transition-transform motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
          </button>
          {expanded && <div id={`mobile-group-${index}`} className="pb-2 pl-3">{releasedTools.filter(tool => group.ids.includes(tool.id)).map(tool => <a key={tool.id} href={tool.path} onClick={() => { setOpen(false); setOpenGroup(null); }} className="block rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-700">{tool.title}</a>)}</div>}
        </div>;
      })}
      <a href="/blog/" onClick={() => setOpen(false)} className="block rounded-lg px-2 py-3 text-sm font-semibold text-slate-700 hover:text-indigo-700 dark:text-slate-200 dark:hover:text-indigo-300">Blog</a>
    </nav>}
  </div>;
}

function ToolSearch({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const matches = releasedTools.filter((tool) => tool.title.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="search-title" className="search-dialog">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="search-title" className="heading text-xl font-bold">Search tools</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Search available WordCounterHere tools.</p>
        </div>
        <button type="button" onClick={() => dialog.current?.close()} className="icon-button" aria-label="Close search">×</button>
      </div>
      <label htmlFor="tool-search" className="mt-6 block text-sm font-semibold">Tool name</label>
      <input id="tool-search" type="search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tools..." className="search-input" />
      <div className="mt-4" aria-live="polite">
        {matches.length ? (
          <ul className="space-y-1">{matches.map((tool) => <li key={tool.id}><a className="search-result" href={tool.path}>{tool.title} <span aria-hidden="true">→</span></a></li>)}</ul>
        ) : <p className="py-4 text-sm text-slate-500 dark:text-slate-400">{releasedTools.length ? 'No available tools match your search.' : 'Tools are still being built. They will appear here when ready.'}</p>}
      </div>
    </dialog>
  );
}

function Page({ focus, setFocus }: { focus: boolean; setFocus: (value: boolean) => void }) {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path === '/') return <Workspace focus={focus} setFocus={setFocus} />;
  if (path === '/blog') return <BlogIndex />;
  if (['/about', '/privacy', '/terms'].includes(path)) return <SitePage slug={path.slice(1)} />;
  if (path === '/contact') return <ContactPage />;
  if (path.startsWith('/blog/')) return <BlogArticle slug={path.slice('/blog/'.length)} />;
  if (path === '/character-counter') return <CharacterCounterPage />;
  if (path === '/readability-checker') return <ReadabilityPage />;
  if (path === '/keyword-density-checker') return <KeywordDensityPage />;
  if (path === '/case-converter') return <CaseConverterPage />;
  if (path === '/text-diff-checker') return <TextDiffPage />;
  if (path === '/words-to-pages') return <WordsToPagesPage />;
  if (path === '/reading-time-calculator') return <ReadingTimePage />;
  if (path === '/lorem-ipsum-generator') return <LoremIpsumPage />;
  return <section><p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">404</p><h1 className="heading mt-3 text-3xl font-bold">Page not found</h1><p className="mt-4 text-slate-600 dark:text-slate-300">This page is not available.</p><a className="mt-5 inline-block font-semibold text-indigo-700 underline dark:text-indigo-300" href="/">Return to home</a></section>;
}

export function App() {
  const [dark, setDark] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (!focus && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [focus]);

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50">
        <a href="#main" className="skip-link">Skip to content</a>
        {!focus && <header className="sticky top-0 z-10 border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <div className="mx-auto flex min-h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
            <a href="/" className="heading flex shrink-0 items-center gap-2.5 font-bold no-underline" aria-label="WordCounterHere home">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-700 text-xl text-white">W</span>
              <span className="text-base max-[380px]:sr-only sm:text-lg">WordCounterHere</span>
            </a>
            <ToolNavigation />
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSearchOpen(true)} className="header-button" aria-label="Search tools (Control or Command K)"><span aria-hidden="true">⌕</span><span className="hidden sm:inline">Search tools</span><kbd className="hidden rounded border border-slate-200 px-1.5 text-xs text-slate-500 lg:inline dark:border-slate-600 dark:text-slate-300">Ctrl K</kbd></button>
              <button type="button" onClick={() => setDark((current) => !current)} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} className="header-button"><span aria-hidden="true">{dark ? '☀' : '☾'}</span><span className="hidden sm:inline">{dark ? 'Light' : 'Dark'}</span></button>
              <MobileNavigation />
            </div>
          </div>
        </header>}
        <main id="main" className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
          <Page focus={focus} setFocus={setFocus} />
        </main>
        {!focus && <footer className="border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
            <div className="grid gap-10 py-12 sm:py-14 lg:grid-cols-[minmax(220px,1.1fr)_minmax(0,2fr)] lg:gap-16">
              <div className="max-w-sm">
                <a href="/" className="heading inline-flex items-center gap-2.5 font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-700 text-xl text-white">W</span>
                  WordCounterHere
                </a>
                <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">Thoughtful tools for clearer writing. Count, explore and work with your text in your browser.</p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-700 dark:text-indigo-300"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg>
                  Browser-based tools
                </div>
              </div>
              <nav aria-label="Footer tools" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 xl:grid-cols-5">
                {toolGroups.map(group => <div key={group.title} className="min-w-0">
                  <h2 className="heading text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">{group.title}</h2>
                  <ul className="mt-4 space-y-3">{releasedTools.filter(tool => group.ids.includes(tool.id)).map(tool => <li key={tool.id}><a className="text-sm leading-5 text-slate-600 transition-colors hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-300" href={tool.path}>{tool.title}</a></li>)}</ul>
                  {group.title === 'Text Generators' && <div className="mt-8"><h2 className="heading text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">Explore</h2><ul className="mt-4 space-y-3">{[['Blog', '/blog/'], ['About', '/about/'], ['Contact', '/contact/'], ['Privacy policy', '/privacy/'], ['Terms and conditions', '/terms/']].map(([label, href]) => <li key={href}><a href={href} className="text-sm text-slate-600 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-300">{label}</a></li>)}<li><button type="button" onClick={() => window.dispatchEvent(new Event('wch:privacy-settings'))} className="text-left text-sm text-slate-600 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-300">Privacy choices</button></li></ul></div>}
                </div>)}
              </nav>
            </div>
            <div className="flex flex-col gap-2 border-t border-slate-200 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:text-slate-400">
              <span>© {new Date().getFullYear()} WordCounterHere</span>
              <span>Every word matters.</span>
            </div>
          </div>
        </footer>}
        {searchOpen && <ToolSearch onClose={() => setSearchOpen(false)} />}
        <PrivacyChoices />
      </div>
    </div>
  );
}
