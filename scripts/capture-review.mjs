import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const output = resolve(process.env.REVIEW_OUTPUT || 'C:/Users/USER/AppData/Local/Temp/opencode/stitch-review');
await mkdir(output, { recursive: true });
const refs = [
  ['character_counter_desktop', 'character-counter'],
  ['readability_checker_desktop', 'readability-checker'],
  ['keyword_density_checker_desktop', 'keyword-density-checker'],
  ['case_converter_desktop', 'case-converter'],
  ['text_diff_checker_desktop', 'text-diff-checker'],
  ['words_to_pages_calculator_desktop', 'words-to-pages'],
  ['reading_time_calculator_desktop', 'reading-time-calculator'],
  ['lorem_ipsum_generator_desktop', 'lorem-ipsum-generator'],
];
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  for (const [folder, route] of refs) {
    const path = resolve('stitch_wordcounterhere_writing_toolkit/stitch_wordcounterhere_writing_toolkit', folder, 'code.html');
    await page.goto(pathToFileURL(path).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.screenshot({ path: `${output}/${route}-stitch.png` });
    await page.goto(`http://127.0.0.1:4173/${route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.screenshot({ path: `${output}/${route}-react.png` });
    console.log(`Captured ${route}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: `${output}/home-mobile.png`, fullPage: true });
} finally {
  await browser.close();
}
