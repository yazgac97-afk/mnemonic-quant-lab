import { IS_GAMBLE_APP } from '../../appKind';

/** App logo (1 Jan 2027): Synapse = the user's Synapse.ico artwork, Alea = the blue-eye A/J artwork — the same
 *  pictures as the Windows and Android launcher icons (build/icon.ico, brand-gamble/icon.ico → public/brand/logo.png, public/gamble/logo.png). */
export function LogoSymbol({ size = 28 }: { size?: number; ring?: string; path?: string }) {
  return <img src={IS_GAMBLE_APP ? './gamble/logo.png' : './brand/logo.png'} width={size} height={size} alt="" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, borderRadius: Math.round(size * 0.22) }} />;
}
