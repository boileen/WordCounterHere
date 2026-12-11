import { useEffect, useState } from 'react';

const CHOICE_KEY = 'wch:google-consent:v1';
const TAG_ID = 'GTM-P2KQ8NPP';
type Choice = 'accepted' | 'declined';

function savedChoice(): Choice | null {
  try {
    const value = localStorage.getItem(CHOICE_KEY);
    return value === 'accepted' || value === 'declined' ? value : null;
  } catch { return null; }
}

function loadGoogleTag() {
  if (document.getElementById('wch-google-tag')) return;
  const target = window as Window & { dataLayer?: unknown[] };
  target.dataLayer = target.dataLayer || [];
  function consent(..._args: unknown[]) { target.dataLayer!.push(arguments); }
  consent('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  consent('consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
  target.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.id = 'wch-google-tag';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${TAG_ID}`;
  document.head.append(script);
}

export function PrivacyChoices() {
  const [choice, setChoice] = useState<Choice | null>(savedChoice);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (choice === 'accepted') loadGoogleTag(); }, [choice]);

  function choose(next: Choice) {
    try { localStorage.setItem(CHOICE_KEY, next); }
    catch { setError('Your choice could not be saved. Your existing setting has not changed.'); return; }
    if (choice === 'accepted' && next === 'declined') {
      // A loaded container can keep running; reload with the rejected choice before continuing.
      window.location.reload();
      return;
    }
    setChoice(next);
    setEditing(false);
    setError('');
  }

  useEffect(() => {
    function openSettings() { setEditing(true); }
    window.addEventListener('wch:privacy-settings', openSettings);
    return () => window.removeEventListener('wch:privacy-settings', openSettings);
  }, []);

  if (choice !== null && !editing) return null;
  return <section role="region" aria-label="Privacy choices" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white p-4 shadow-[0_-8px_28px_rgba(15,23,42,0.12)] dark:border-slate-700 dark:bg-slate-800">
    <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="heading text-base font-bold">Your privacy choices</h2><p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">With your permission, we load Google services that may use cookies and collect visit information for measurement or advertising. You can decline or change this choice later. <a href="/privacy/" className="text-indigo-700 underline dark:text-indigo-300">Privacy policy</a></p>{error && <p role="alert" className="mt-1 text-sm text-red-700 dark:text-red-300">{error}</p>}</div>
      <div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={() => choose('declined')} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-slate-600">Decline optional services</button><button type="button" onClick={() => choose('accepted')} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white">Accept Google services</button></div>
    </div>
  </section>;
}
