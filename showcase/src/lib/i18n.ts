export interface BiText {
  en: string;
  id: string;
}

export function bi(text: BiText, tag: 'span' | 'p' | 'div' = 'span'): string {
  return `<${tag} lang="en">${escapeHtml(text.en)}</${tag}><${tag} lang="id">${escapeHtml(text.id)}</${tag}>`;
}

export function biRaw(en: string, id: string): string {
  return `<span lang="en">${en}</span><span lang="id">${id}</span>`;
}

export function currentLang(): 'en' | 'id' {
  return document.documentElement.getAttribute('data-lang') === 'id' ? 'id' : 'en';
}

export function pick(text: BiText): string {
  return currentLang() === 'id' ? text.id : text.en;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function onLangChange(cb: (lang: 'en' | 'id') => void): () => void {
  const obs = new MutationObserver(() => cb(currentLang()));
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  return () => obs.disconnect();
}
