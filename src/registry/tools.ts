export type Tool = {
  id: string;
  title: string;
  path: string;
  status: 'planned' | 'released';
};

// Tools listed here as released must have a working route and static HTML output.
export const tools: Tool[] = [
  { id: 'word-counter', title: 'Word Counter', path: '/', status: 'released' },
  { id: 'character-counter', title: 'Character Counter', path: '/character-counter', status: 'released' },
  { id: 'readability', title: 'Readability Checker', path: '/readability-checker', status: 'released' },
  { id: 'keywords', title: 'Keyword Density Checker', path: '/keyword-density-checker', status: 'released' },
  { id: 'case', title: 'Case Converter', path: '/case-converter', status: 'released' },
  { id: 'diff', title: 'Text Diff Checker', path: '/text-diff-checker', status: 'released' },
  { id: 'pages', title: 'Words to Pages', path: '/words-to-pages', status: 'released' },
  { id: 'reading-time', title: 'Reading Time Calculator', path: '/reading-time-calculator', status: 'released' },
  { id: 'lorem', title: 'Lorem Ipsum Generator', path: '/lorem-ipsum-generator', status: 'released' },
];

export const releasedTools = tools.filter((tool) => tool.status === 'released');
