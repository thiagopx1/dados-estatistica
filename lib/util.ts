export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/** texto com `código` entre crases */
export const fmtTxt = (s: string) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
/** destaca comentários: # no R e -- no SQL (como no guia original) */
export function hl(code: string, sql = false) {
  return esc(code)
    .split('\n')
    .map((l) => {
      let i = -1, inS = false, q = '';
      for (let k = 0; k < l.length; k++) {
        const ch = l[k];
        if (inS) { if (ch === q) inS = false; continue; }
        if (ch === '"' || ch === "'") { inS = true; q = ch; continue; }
        if (ch === '#' && !sql) { i = k; break; }
        if (ch === '-' && l[k + 1] === '-' && sql) { i = k; break; }
      }
      return i < 0 ? l : l.slice(0, i) + '<span class="cm">' + l.slice(i) + '</span>';
    })
    .join('\n');
}
