import articles from '../content/articles.json';

const toolNames: Record<string, string> = {
  '/': 'Word Counter',
  '/character-counter': 'Character Counter',
  '/words-to-pages': 'Words to Pages',
  '/reading-time-calculator': 'Reading Time Calculator',
};

export function BlogIndex() {
  return <section className="mx-auto max-w-6xl py-4 sm:py-8">
    <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">WordCounterHere guides</p>
    <h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">The writing blog</h1>
    <p className="mt-3 max-w-2xl leading-7 text-slate-600 dark:text-slate-300">Practical answers to common questions about word counts, page lengths, reading and speaking time.</p>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{articles.map(article => <article key={article.slug} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">{article.category}</p>
      <h2 className="heading mt-3 text-lg font-bold"><a className="hover:text-indigo-700 dark:hover:text-indigo-300" href={`/blog/${article.slug}/`}>{article.title}</a></h2>
      <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{article.description}</p>
      <a className="mt-4 self-start text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300" href={`/blog/${article.slug}/`}>Read guide <span aria-hidden="true">→</span><span className="sr-only">: {article.title}</span></a>
    </article>)}</div>
  </section>;
}

export function BlogArticle({ slug }: { slug: string }) {
  const article = articles.find(item => item.slug === slug);
  if (!article) return <section><h1 className="heading text-3xl font-bold">Article not found</h1><p className="mt-3 text-slate-600 dark:text-slate-300">This guide is not available.</p><a className="mt-4 inline-block text-indigo-700 underline dark:text-indigo-300" href="/blog/">Browse the blog</a></section>;
  const related = articles.filter(item => item.slug !== article.slug && item.category === article.category).slice(0, 3);
  return <article className="mx-auto max-w-3xl py-4 sm:py-8">
    <nav aria-label="Breadcrumb" className="text-sm text-slate-500 dark:text-slate-400"><a href="/" className="hover:underline">Home</a> / <a href="/blog/" className="hover:underline">Blog</a> / <span>{article.category}</span></nav>
    <p className="mt-6 text-sm font-semibold text-indigo-700 dark:text-indigo-300">{article.category}</p>
    <h1 className="heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{article.title}</h1>
    <div className="mt-8 space-y-5 text-base leading-7 text-slate-700 dark:text-slate-200">{article.content.map((block, index) => {
      if (block.type === 'heading') return <h2 key={index} className="heading pt-3 text-xl font-bold text-slate-900 dark:text-slate-50">{block.text}</h2>;
      if (block.type === 'table' && block.rows) return <div key={index} className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700"><table className="w-full text-left text-sm"><tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex} className="border-b border-slate-200 last:border-0 dark:border-slate-700">{row.map((cell, cellIndex) => rowIndex === 0 && article.category === 'Pages' ? <th key={cellIndex} scope="col" className="bg-slate-50 px-4 py-2 font-semibold dark:bg-slate-800">{cell}</th> : <td key={cellIndex} className="px-4 py-2">{cell}</td>)}</tr>)}</tbody></table></div>;
      return <p key={index}>{block.text}</p>;
    })}</div>
    <aside className="mt-10 rounded-xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-800 dark:bg-indigo-950"><h2 className="heading font-bold">Put it into practice</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Try the related tool with your own text.</p><a className="mt-3 inline-block text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300" href={article.tool}>Open {toolNames[article.tool]} →</a></aside>
    {related.length > 0 && <section className="mt-10 border-t border-slate-200 pt-6 dark:border-slate-700"><h2 className="heading text-xl font-bold">Related guides</h2><ul className="mt-3 space-y-2">{related.map(item => <li key={item.slug}><a className="text-indigo-700 hover:underline dark:text-indigo-300" href={`/blog/${item.slug}/`}>{item.title}</a></li>)}</ul></section>}
  </article>;
}
