/**
 * Universal book engine (MASTER EXPANSION, phase 6): turn a user's book file into chapters, key terms and
 * active-recall material, entirely on the device. Supported: TXT, Markdown, EPUB and DOCX (read with the browser's
 * own deflate decoder). PDF and scanned books are not read here (no PDF parser or OCR is bundled) — the UI says so.
 * The book's text is data: nothing in it is ever executed or followed as an instruction.
 */

// ------------------------------------------------------------------ zip (EPUB/DOCX containers)
async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate-raw');
  const out = new Response(new Blob([data as Uint8Array<ArrayBuffer>]).stream().pipeThrough(ds));
  return new Uint8Array(await out.arrayBuffer());
}
/** Reads every file of a zip archive (stored or deflated entries) using the central directory. */
export async function unzip(buf: ArrayBuffer): Promise<Map<string, Uint8Array>> {
  const b = new Uint8Array(buf), v = new DataView(buf);
  let eocd = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not a zip archive');
  const n = v.getUint16(eocd + 10, true); let p = v.getUint32(eocd + 16, true);
  const files = new Map<string, Uint8Array>();
  const dec = new TextDecoder();
  for (let k = 0; k < n; k++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('bad zip directory');
    const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true);
    const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
    const name = dec.decode(b.subarray(p + 46, p + 46 + nl));
    const lnl = v.getUint16(off + 26, true), lxl = v.getUint16(off + 28, true);
    const start = off + 30 + lnl + lxl;
    const raw = b.subarray(start, start + csize);
    if (!name.endsWith('/')) files.set(name, method === 0 ? raw : method === 8 ? await inflateRaw(raw) : new Uint8Array());
    p += 46 + nl + xl + cl;
  }
  return files;
}

// ------------------------------------------------------------------ text helpers
const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote|section)>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e.toLowerCase()] ?? m))
    .replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
const firstHeading = (html: string) => { const m = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(html) ?? /<title>([\s\S]*?)<\/title>/i.exec(html); return m ? htmlToText(m[1]).slice(0, 120) : ''; };

export interface RawChapter { title: string; text: string }
export interface ParsedBook { title: string; author?: string; format: 'txt' | 'md' | 'epub' | 'docx'; chapters: RawChapter[] }

/** Split plain text into chapters at headings; fall back to ~12k-character parts at paragraph breaks. */
export function chapterize(text: string, md: boolean): RawChapter[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const isHead = (l: string) => (md ? /^#{1,2}\s+\S/.test(l) : /^\s*(chapter|bölüm|part|kısım|section)\s+[\w\dIVXLC]+\b.{0,80}$/i.test(l));
  const out: RawChapter[] = []; let cur: RawChapter | null = null;
  for (const l of lines) {
    if (isHead(l)) { if (cur && cur.text.trim()) out.push(cur); cur = { title: l.replace(/^#+\s*/, '').trim().slice(0, 120), text: '' }; }
    else { if (!cur) cur = { title: '', text: '' }; cur.text += l + '\n'; }
  }
  if (cur && cur.text.trim()) out.push(cur);
  const good = out.filter((c) => c.text.trim().length > 200);
  if (good.length >= 2) return good.map((c, i) => ({ title: c.title || `Part ${i + 1}`, text: c.text.trim() }));
  // fallback: equal-ish parts at paragraph breaks
  const paras = text.split(/\n\s*\n/); const parts: RawChapter[] = []; let buf = '';
  for (const p of paras) { buf += p + '\n\n'; if (buf.length > 12000) { parts.push({ title: `Part ${parts.length + 1}`, text: buf.trim() }); buf = ''; } }
  if (buf.trim()) parts.push({ title: `Part ${parts.length + 1}`, text: buf.trim() });
  return parts;
}

export async function parseBookFile(name: string, buf: ArrayBuffer): Promise<ParsedBook> {
  const ext = (name.split('.').pop() ?? '').toLowerCase();
  const base = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  if (ext === 'txt' || ext === 'md' || ext === 'markdown') {
    const text = new TextDecoder().decode(buf);
    return { title: base, format: ext === 'txt' ? 'txt' : 'md', chapters: chapterize(text, ext !== 'txt') };
  }
  if (ext === 'epub') {
    const files = await unzip(buf); const dec = new TextDecoder();
    const container = dec.decode(files.get('META-INF/container.xml') ?? new Uint8Array());
    const opfPath = /full-path="([^"]+)"/.exec(container)?.[1];
    if (!opfPath || !files.has(opfPath)) throw new Error('EPUB without a package file');
    const opf = dec.decode(files.get(opfPath)!); const dir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
    const title = htmlToText(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i.exec(opf)?.[1] ?? '') || base;
    const author = htmlToText(/<dc:creator[^>]*>([\s\S]*?)<\/dc:creator>/i.exec(opf)?.[1] ?? '') || undefined;
    const manifest = new Map<string, string>();
    for (const m of opf.matchAll(/<item\b[^>]*>/gi)) { const id = /\bid="([^"]+)"/.exec(m[0])?.[1], href = /\bhref="([^"]+)"/.exec(m[0])?.[1]; if (id && href) manifest.set(id, decodeURIComponent(href)); }
    const spine = [...opf.matchAll(/<itemref\b[^>]*idref="([^"]+)"/gi)].map((m) => manifest.get(m[1])).filter(Boolean) as string[];
    const chapters: RawChapter[] = [];
    for (const href of spine) {
      const f = files.get(dir + href) ?? files.get(href); if (!f) continue;
      const html = dec.decode(f); const text = htmlToText(html);
      if (text.length < 300) continue; // covers, title pages
      chapters.push({ title: firstHeading(html) || `Part ${chapters.length + 1}`, text });
    }
    return { title, author, format: 'epub', chapters };
  }
  if (ext === 'docx') {
    const files = await unzip(buf); const xml = new TextDecoder().decode(files.get('word/document.xml') ?? new Uint8Array());
    if (!xml) throw new Error('DOCX without word/document.xml');
    // headings become markdown "#"; paragraphs become lines
    const md = [...xml.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g)].map((m) => { const p = m[0]; const txt = [...p.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g)].map((x) => x[1]).join(''); const head = /<w:pStyle w:val="(Heading|Başlık)?[12]"/i.test(p) || /w:val="Title"/.test(p); return (head && txt ? '# ' : '') + htmlToText(txt); }).join('\n');
    return { title: base, format: 'docx', chapters: chapterize(md, true) };
  }
  throw new Error(ext === 'pdf' ? 'pdf' : 'format');
}

// ------------------------------------------------------------------ learning material
const STOP = new Set('about above after again against all also although always among and another any are around because been before being between both but can cannot could does doing down during each either even every first from further have having here however into itself just more most much must never only other over same should since some such than that their them then there these they this those through under until very were what when where which while whose will with within without would your yours ama ancak bile bir biri birçok böyle çok daha değil diğer gibi göre hem için ile ise kadar nasıl neden olan olarak olduğu sonra şey şöyle tüm veya yani'.split(' '));
const words = (s: string) => s.toLocaleLowerCase().match(/[\p{L}][\p{L}'’-]{3,}/gu) ?? [];
/** Terms frequent in this chapter relative to the whole book (a simple tf-idf). */
export function keyTerms(chapter: string, all: string[], k = 15): string[] {
  const tf = new Map<string, number>();
  for (const w of words(chapter)) if (!STOP.has(w) && w.length >= 5) tf.set(w, (tf.get(w) ?? 0) + 1);
  const N = all.length;
  const df = (w: string) => all.reduce((a, c) => a + (c.toLocaleLowerCase().includes(w) ? 1 : 0), 0);
  return [...tf.entries()].filter(([, n]) => n >= 2).map(([w, n]) => [w, n * Math.log((N + 1) / df(w))] as const).sort((a, b) => b[1] - a[1]).slice(0, k).map(([w]) => w);
}
/** Share of the chapter's key terms that appear in a free recall. A rough coverage signal, not a measure of understanding. */
export function recallCoverage(recall: string, terms: string[]): number {
  if (!terms.length) return 0;
  const got = new Set(words(recall));
  return terms.filter((t) => got.has(t) || [...got].some((g) => g.startsWith(t.slice(0, Math.max(5, t.length - 2))))).length / terms.length;
}
export interface Cloze { sentence: string; answer: string }
/** Fill-in-the-blank items: sentences of reasonable length containing a key term, the term blanked. */
export function clozes(chapter: string, terms: string[], n = 6): Cloze[] {
  const sents = chapter.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[\p{Lu}"“(])/u).filter((s) => s.length > 50 && s.length < 260);
  const out: Cloze[] = []; const used = new Set<string>();
  for (const t of terms) {
    if (out.length >= n) break;
    const s = sents.find((x) => !used.has(x) && new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'iu').test(x));
    if (!s) continue;
    used.add(s);
    out.push({ sentence: s.replace(new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'iu'), '_____'), answer: t });
  }
  return out;
}

// ------------------------------------------------------------------ storage of book text (IndexedDB; localStorage is too small)
const DB = 'mql-books', STORE = 'text';
function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}
export async function saveBookText(id: string, chapters: string[]): Promise<void> {
  const d = await db(); await new Promise<void>((res, rej) => { const tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(chapters, id); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
}
export async function loadBookText(id: string): Promise<string[] | null> {
  const d = await db(); return new Promise((res, rej) => { const tx = d.transaction(STORE, 'readonly'); const r = tx.objectStore(STORE).get(id); r.onsuccess = () => res((r.result as string[]) ?? null); r.onerror = () => rej(r.error); });
}
export async function deleteBookText(id: string): Promise<void> {
  const d = await db(); await new Promise<void>((res) => { const tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(id); tx.oncomplete = () => res(); tx.onerror = () => res(); });
}
