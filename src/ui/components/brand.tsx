import { IS_GAMBLE_APP } from '../../appKind';

/** App logo (Dec 2026): Mnemonic Quant Lab = line brain with a gold bolt; Gambling Math Lab = A and J cards with a
 *  probability curve. Same files as the launcher icons (brand-src/*.svg → public/icon.svg, public/gamble/icon.svg). */
export function LogoSymbol({ size = 28 }: { size?: number; ring?: string; path?: string }) {
  return <img src={IS_GAMBLE_APP ? './gamble/icon.svg' : './icon.svg'} width={size} height={size} alt="" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, borderRadius: Math.round(size * 0.22) }} />;
}
