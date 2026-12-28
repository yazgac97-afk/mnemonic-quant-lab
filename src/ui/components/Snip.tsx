/**
 * Screen snip → AI (28 Dec 2026): press S (or the crop button in the assistant), drag over any part of the screen,
 * and that picture goes straight to the assistant with "explain / solve this". Esc cancels.
 * Desktop: the window's own pixels (Electron capturePage). Phone / web: the page is drawn to a picture and cropped.
 */
import { useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { L, useLang, useT } from '../../i18n';
import { useExamLocked } from '../../core/examLock';
import { askAssistant, toShot, typing, SNIP_EVENT } from './aiBus';

type Rect = { x: number; y: number; w: number; h: number };
type Bridge = { rect: (r: { x: number; y: number; width: number; height: number }) => Promise<string> };

async function capture(r: Rect): Promise<string> {
  const b = (window as unknown as { mqlCapture?: Bridge }).mqlCapture;
  if (b) return b.rect({ x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.w), height: Math.round(r.h) });
  // draw the page content (or the whole app when the box is outside it) and cut out the box
  const content = document.querySelector('.main .content') as HTMLElement | null;
  const cr = content?.getBoundingClientRect();
  const inside = !!cr && r.x >= cr.left && r.y >= cr.top && r.x + r.w <= cr.right;
  const node = inside ? content! : document.body;
  const base = inside ? cr! : { left: 0, top: 0 };
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const url = await toPng(node, { pixelRatio: ratio, cacheBust: false, filter: (n) => !(n instanceof HTMLElement && n.classList.contains('snip-layer')) });
  const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(r.w * ratio)); c.height = Math.max(1, Math.round(r.h * ratio));
  c.getContext('2d')!.drawImage(img, (r.x - base.left) * ratio, (r.y - base.top) * ratio, r.w * ratio, r.h * ratio, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

export function Snip() {
  const t = useT();
  const lang = useLang();
  const locked = useExamLocked();
  const [on, setOn] = useState(false);
  const [box, setBox] = useState<Rect | null>(null);
  const [busy, setBusy] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const open = () => { if (!locked) { setOn(true); setBox(null); } };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOn(false); return; }
      if (e.key.toLowerCase() !== 's' || locked) return;
      // S on its own (not while typing), or Ctrl+Shift+S anywhere
      const combo = (e.ctrlKey || e.metaKey) && e.shiftKey;
      if (!combo && (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey)) return;
      e.preventDefault(); open();
    };
    window.addEventListener(SNIP_EVENT, open);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener(SNIP_EVENT, open); window.removeEventListener('keydown', key); };
  }, [locked]);
  if (!on) return busy ? <div className="snip-busy">{t(L('Reading the selection…', 'Seçim okunuyor…'))}</div> : null;
  const done = async (r: Rect) => {
    setOn(false); setBox(null);
    if (r.w < 8 || r.h < 8) return;
    setBusy(true);
    try {
      // let the overlay disappear before taking the picture
      await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 60))));
      const shot = await toShot(await capture(r));
      askAssistant({ image: shot, send: true, prompt: lang === 'tr' ? 'Seçtiğim bu bölümü açıkla; içinde bir soru ya da işlem varsa adım adım çöz.' : 'Explain the part I selected; if it contains a question or a calculation, solve it step by step.' });
    } catch {
      askAssistant({ prompt: lang === 'tr' ? 'Seçimin resmi alınamadı — ekran görüntüsünü resim düğmesiyle ekleyebilirsin.' : 'The selection could not be captured — you can attach a screenshot with the picture button.' });
    } finally { setBusy(false); }
  };
  return (
    <div className="snip-layer"
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); start.current = { x: e.clientX, y: e.clientY }; setBox({ x: e.clientX, y: e.clientY, w: 0, h: 0 }); }}
      onPointerMove={(e) => { const s = start.current; if (s) setBox({ x: Math.min(s.x, e.clientX), y: Math.min(s.y, e.clientY), w: Math.abs(e.clientX - s.x), h: Math.abs(e.clientY - s.y) }); }}
      onPointerUp={() => { const b = box; start.current = null; if (b) void done(b); }}>
      {!box?.w && <div className="snip-hint">{t(L('Drag over the part you want to ask about — Esc to cancel', 'Sormak istediğin bölümün üstünden sürükle — iptal için Esc'))}<button onPointerDown={(e) => e.stopPropagation()} onClick={() => setOn(false)}>{t(L('Cancel', 'İptal'))}</button></div>}
      {box && box.w > 0 && <div className="snip-box" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />}
    </div>
  );
}
