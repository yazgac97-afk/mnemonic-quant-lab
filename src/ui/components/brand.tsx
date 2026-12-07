import { IS_GAMBLE_APP } from '../../appKind';

/** MQL 2.0 symbol: Q squircle with an M-shaped price path ending in the last print. Gambling Math Lab: a card and a die. */
export function LogoSymbol({ size = 28, ring = 'var(--foreground-primary)', path = 'var(--accent-primary)' }: { size?: number; ring?: string; path?: string }) {
  if (IS_GAMBLE_APP) return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="9" y="9" width="25" height="35" rx="4" transform="rotate(-14 21.5 26.5)" fill="none" stroke="var(--foreground-muted)" strokeWidth="3.2" />
      <rect x="24" y="22" width="28" height="28" rx="7" fill="none" stroke={ring} strokeWidth="4" />
      <g fill={path}><circle cx="31" cy="29" r="2.7" /><circle cx="45" cy="29" r="2.7" /><circle cx="38" cy="36" r="2.7" /><circle cx="31" cy="43" r="2.7" /><circle cx="45" cy="43" r="2.7" /></g>
    </svg>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="11" y="10" width="40" height="40" rx="14" fill="none" stroke={ring} strokeWidth="4.6" />
      <path d="M40 41 L51.5 52.5" stroke={ring} strokeWidth="4.6" strokeLinecap="round" />
      <polyline points="19,37 24.5,22.5 31,31.5 37.5,22.5 41.5,31.5" fill="none" stroke={path} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="41.5" cy="31.5" r="3" fill={path} />
    </svg>
  );
}
