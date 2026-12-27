/** Zoom in / zoom out control (27 Dec 2026): −  100%  + ; tap the percentage to go back to 100%. */
import { useEffect, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { L, useT } from '../../i18n';
import { getZoom, onZoom, zoomIn, zoomOut, zoomReset, ZOOM_MAX, ZOOM_MIN } from '../../core/zoom';

export function useZoom(): number {
  const [z, setZ] = useState(getZoom);
  useEffect(() => onZoom(setZ), []);
  return z;
}

export function ZoomControl({ className = '' }: { className?: string }) {
  const t = useT();
  const z = useZoom();
  return (
    <div className={`zoomc ${className}`} role="group" aria-label={t(L('Zoom', 'Yakınlaştırma'))}>
      <button onClick={zoomOut} disabled={z <= ZOOM_MIN} aria-label={t(L('Zoom out', 'Uzaklaştır'))} title={t(L('Zoom out (Ctrl −)', 'Uzaklaştır (Ctrl −)'))}><ZoomOut size={15} /></button>
      <button className="zoomc-v" onClick={zoomReset} title={t(L('Back to 100% (Ctrl 0)', '%100’e dön (Ctrl 0)'))}>{Math.round(z * 100)}%</button>
      <button onClick={zoomIn} disabled={z >= ZOOM_MAX} aria-label={t(L('Zoom in', 'Yakınlaştır'))} title={t(L('Zoom in (Ctrl +)', 'Yakınlaştır (Ctrl +)'))}><ZoomIn size={15} /></button>
    </div>
  );
}
