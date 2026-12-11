import { useState, type FormEvent } from 'react';
import pages from '../content/sitePages.json';

export function SitePage({ slug }: { slug: string }) {
  const page = pages.find(item => item.slug === slug);
  if (!page) return null;
  return <article className="mx-auto max-w-3xl py-4 sm:py-8">
    <a href="/" className="text-sm text-slate-500 hover:text-indigo-700 dark:text-slate-400">Home</a>
    <h1 className="heading mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{page.title}</h1>
    {page.draft && <p className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">Draft only — the operator should obtain legal review and confirm the live services, consent settings and hosting details before launch.</p>}
    <div className="mt-8 space-y-8">{page.sections.map(section => <section key={section.heading}><h2 className="heading text-xl font-bold">{section.heading}</h2><div className="mt-3 space-y-3 leading-7 text-slate-700 dark:text-slate-200">{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></section>)}</div>
  </article>;
}

export function ContactPage() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setStatus('');
    try {
      const response = await fetch('/contact-submit.php', { method: 'POST', body: new FormData(form) });
      if (!(response.headers.get('content-type') ?? '').includes('application/json')) throw new Error();
      const result: { ok?: boolean } = await response.json();
      if (!response.ok || !result.ok) throw new Error();
      form.reset();
      setStatus('Your message was accepted for delivery. Thank you.');
    } catch {
      setStatus('The form could not send your message. Please email omegapitechnologies@gmail.com instead.');
    } finally { setBusy(false); }
  }
  return <section className="mx-auto max-w-3xl py-4 sm:py-8">
    <a href="/" className="text-sm text-slate-500 hover:text-indigo-700 dark:text-slate-400">Home</a>
    <h1 className="heading mt-4 text-3xl font-bold sm:text-4xl">Contact us</h1>
    <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">Questions or feedback? Email <a className="text-indigo-700 underline dark:text-indigo-300" href="mailto:omegapitechnologies@gmail.com">omegapitechnologies@gmail.com</a> or use the form below.</p>
    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Messages are sent to the hosting server for email delivery. Please don’t include sensitive document text.</p>
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <label className="block text-sm font-medium">Name<input className="settings-input" name="name" required maxLength={100} autoComplete="name" /></label>
      <label className="block text-sm font-medium">Email<input className="settings-input" name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label className="block text-sm font-medium">Message<textarea className="settings-input min-h-40" name="message" required minLength={10} maxLength={5000} /></label>
      <div className="sr-only" aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p className="text-sm text-slate-500 dark:text-slate-400">By sending this form, you submit your details for the purpose of responding to your message. See the <a className="underline" href="/privacy/">privacy draft</a>.</p>
      <button disabled={busy} type="submit" className="rounded-lg bg-indigo-700 px-4 py-2.5 font-semibold text-white disabled:opacity-60">{busy ? 'Sending…' : 'Send message'}</button>
      <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{status}</p>
    </form>
  </section>;
}
