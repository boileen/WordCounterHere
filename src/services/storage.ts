const DRAFT_KEY = 'wch:draft:v1';
const CONSENT_KEY = 'wch:draft-consent:v1';

type Draft = { text: string; savedAt: string; version: 1 };

function available() {
  try {
    const key = '__wch_test__';
    localStorage.setItem(key, '1');
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function draftStorageAvailable() {
  return available();
}

export function hasDraftConsent() {
  return available() && localStorage.getItem(CONSENT_KEY) === 'yes';
}

export function setDraftConsent(enabled: boolean) {
  if (!available()) return;
  if (enabled) localStorage.setItem(CONSENT_KEY, 'yes');
  else {
    localStorage.removeItem(CONSENT_KEY);
    localStorage.removeItem(DRAFT_KEY);
  }
}

export function loadDraft(): Draft | null {
  if (!hasDraftConsent()) return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Draft>;
    if (parsed.version !== 1 || typeof parsed.text !== 'string' || typeof parsed.savedAt !== 'string') return null;
    return { version: 1, text: parsed.text, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

export function saveDraft(text: string) {
  if (!hasDraftConsent()) return;
  localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 1, text, savedAt: new Date().toISOString() } satisfies Draft));
}

export function clearDraft() {
  if (!available()) return;
  localStorage.removeItem(DRAFT_KEY);
}
