# Counting rules, version 1

`src/engines/counting.ts` is the initial shared counting engine. It uses `Intl.Segmenter` for word, sentence and grapheme segmentation when available. Adjacent word-like segments joined by an ASCII hyphen or straight/curly apostrophe count as one word. Numbers count as words; standalone punctuation and emoji do not. Unique words are NFC-normalized and locale-lowercased.

Visible characters are grapheme clusters. Code points, UTF-16 units, UTF-8 bytes, Unicode letters and decimal digits are reported separately. CRLF is one line break; non-empty text has one more physical line than line breaks. Paragraphs are non-empty blocks separated by blank lines.

Without `Intl.Segmenter`, the deterministic fallback uses Unicode letter/mark/number runs for words, punctuation-based sentence splitting, and code points for characters. This fallback can split combined characters and differs for languages without spaces; do not describe it as fully equivalent to grapheme or locale-aware counting. Browser support and fallback quality need review before release. Locale differences can also affect segmentation when `Intl.Segmenter` is available.

This module is a foundation, not a completed tool. It has not yet been connected to an editor or benchmarked on large documents. The PRD's full fixture, compatibility, performance, and privacy gates remain outstanding.
