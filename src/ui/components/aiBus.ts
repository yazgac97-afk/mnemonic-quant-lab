/**
 * Talking to the AI assistant from anywhere (28 Dec 2026): a selected passage, a screen snip or a preset question
 * opens the assistant panel and — when asked to — sends straight away.
 */
export interface Shot { mediaType: string; base64: string; url: string }
/** 29 Dec 2026: every AI entry point goes to the one panel — with optional material (an exercise, a lesson) and a mode */
export interface AskDetail { quote?: string; prompt?: string; image?: Shot; send?: boolean; context?: string; contextLabel?: string; mode?: import('../../ai/client').AiMode; local?: string }
export const ASK_EVENT = 'mql:copilot-ask';
export const SNIP_EVENT = 'mql:snip';
export function askAssistant(d: AskDetail): void { window.dispatchEvent(new CustomEvent<AskDetail>(ASK_EVENT, { detail: d })); }
export function startSnip(): void { window.dispatchEvent(new Event(SNIP_EVENT)); }
/** open the panel without asking anything (e.g. to add the key) */
export function openAssistant(): void { window.dispatchEvent(new Event('mql:copilot')); }

/** shrink an image so it is quick to send (long side ≤ 1568 px, JPEG on white) */
export async function toShot(file: Blob | string): Promise<Shot> {
  const url = typeof file === 'string' ? file : URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const k = Math.min(1, 1568 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const data = c.toDataURL('image/jpeg', 0.88);
    return { mediaType: 'image/jpeg', base64: data.split(',')[1], url: data };
  } finally { if (typeof file !== 'string') URL.revokeObjectURL(url); }
}

/** true when the user is typing somewhere (keyboard shortcuts must not fire) */
export function typing(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}
