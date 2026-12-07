"""Import selected article drafts from the local DOCX handoff.

The resulting JSON is committed content; the website does not need the DOCX
files or this script at runtime. Run only when deliberately updating content.
"""
import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlparse

SOURCE = Path('WordCounterHere-100-SEO-Articles')
DESTINATION = Path('src/content/articles.json')
SELECTED = ['031', '032', '033', '034', '035', '036', '044', '045', '046', '053', '054', '056', '057', '058', '059', '060', '061', '063', '064', '065', '066']
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
W = '{' + NS['w'] + '}'


def text(element):
    return ''.join(node.text or '' for node in element.findall('.//w:t', NS)).strip()


def clean(value):
    value = value.replace('1 single-spaced pages', '1 single-spaced page').replace('1 double-spaced pages', '1 double-spaced page')
    value = value.replace('a 8-minute', 'an 8-minute').replace('A 8-minute', 'An 8-minute')
    return re.sub(r'(?<![\d.])1 pages\b', '1 page', value)


articles = json.loads(DESTINATION.read_text(encoding='utf-8')) if DESTINATION.exists() else []
existing_slugs = {article['slug'] for article in articles}
added = 0
for number in SELECTED:
    filename = next(SOURCE.glob(f'{number}-*.docx'))
    with zipfile.ZipFile(filename) as doc:
        body = ET.fromstring(doc.read('word/document.xml')).find('w:body', NS)
    children = list(body)
    title = clean(text(children[0]))
    paragraphs = [text(child) for child in children if child.tag == W + 'p']
    description = clean(next(p.removeprefix('Meta description: ') for p in paragraphs if p.startswith('Meta description: ')))
    url = next(p.removeprefix('Proposed URL: ') for p in paragraphs if p.startswith('Proposed URL: '))
    slug = urlparse(url).path.strip('/').split('/')[-1]
    if slug in existing_slugs:
        continue
    category = re.search(r'Category:\s*(.*?)\s*\|', next(p for p in paragraphs if p.startswith('Category:'))).group(1)
    content = []
    in_article = False
    for child in children:
        if child.tag == W + 'p':
            value = clean(text(child))
            if value == 'Article':
                in_article = True
                continue
            if not in_article or not value:
                continue
            if value == 'Related guides':
                break
            style = child.find('./w:pPr/w:pStyle', NS)
            kind = 'heading' if style is not None and style.get(W + 'val', '').startswith('Heading') else 'paragraph'
            content.append({'type': kind, 'text': value})
        elif in_article and child.tag == W + 'tbl':
            rows = [[text(cell) for cell in row.findall('./w:tc', NS)] for row in child.findall('./w:tr', NS)]
            if rows:
                content.append({'type': 'table', 'rows': rows})
    if category == 'Pages':
        content.append({'type': 'paragraph', 'text': 'The Words to Pages calculator currently starts at 275 words per page. Change that value to 500 for the single-spaced assumption or 250 for the double-spaced assumption used in this guide.'})
    if number == '062':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere does not currently open PDF files directly. Copy selectable PDF text into the editor; scanned PDFs need separate text recognition before their text can be counted.'})
    if number == '048':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere counts internal hyphenated words and contractions as one word, includes numbers, and excludes standalone punctuation and emoji. Results can differ by browser and language.'})
    if number == '050':
        content.append({'type': 'paragraph', 'text': 'The Character Counter’s no-spaces figure excludes whitespace, including tabs and line breaks, not only ordinary spaces. Visible characters and encoded units can differ for emoji and combined letters.'})
    if number == '051':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere uses browser sentence segmentation. It may split after abbreviations such as “Dr.”, and results can differ between browsers and languages. Review the count manually when accuracy matters.'})
    if number == '052':
        content.append({'type': 'paragraph', 'text': 'In WordCounterHere’s plain-text editor, paragraphs are non-empty blocks separated by blank lines. A single line break does not start a new paragraph, so counts may differ from a word processor’s paragraph marks.'})
    if number == '053':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere counts physical lines separated by line breaks: empty text has zero lines, and a trailing line break creates an empty final line.'})
    if number == '054':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere normalizes words to NFC and compares them without case. Its count uses the browser’s word segmentation, which may differ across languages or browsers.'})
    if number == '056':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere includes numeric word-like tokens in its word count. The segmentation of numeric formats can vary by language and browser.'})
    if number == '058':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere relies on the browser’s language-aware segmentation when available. Browser and locale differences, or a fallback on older browsers, can produce different results.'})
    if number == '059':
        content.append({'type': 'paragraph', 'text': 'The Character Counter shows visible-character, code-point, UTF-16 and UTF-8 byte counts separately. In browsers without grapheme segmentation, the visible-character fallback can split combined symbols.'})
    if number == '063':
        content.append({'type': 'paragraph', 'text': 'The main editor can open local TXT and Markdown files encoded as UTF-8. Check the imported text before relying on its count.'})
    if number == '064':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere does not fetch a webpage from its URL. Select and copy the text you want to count, then paste it into the editor.'})
    if number == '065':
        content.append({'type': 'paragraph', 'text': 'WordCounterHere does not directly import spreadsheets. Copy the desired cells as text and check which rows or columns are included before counting.'})
    tool = '/words-to-pages' if category == 'Pages' else '/reading-time-calculator' if category in ('Speaking', 'Reading') else '/character-counter' if number in ('049', '050', '059') else '/'
    articles.append({'slug': slug, 'title': title, 'description': description, 'category': category, 'tool': tool, 'source': filename.name, 'content': content})
    existing_slugs.add(slug)
    added += 1

DESTINATION.parent.mkdir(parents=True, exist_ok=True)
DESTINATION.write_text(json.dumps(articles, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Added {added} article drafts; {len(articles)} articles total in {DESTINATION}')
