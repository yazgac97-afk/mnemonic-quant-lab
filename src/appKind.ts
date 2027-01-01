/**
 * Which app this build is. "full" = Mnemonic Quant Lab; "gamble" = Gambling Math Lab, a separate
 * app (own app ID, name and icon) built from the same code with only the gambling books
 * (Bollman, Dittmar) and the Probability-from-scratch course. Set at build time: VITE_APP_KIND.
 */
export type AppKind = 'full' | 'gamble';
export const APP_KIND: AppKind = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_APP_KIND === 'gamble' ? 'gamble' : 'full';
export const IS_GAMBLE_APP = APP_KIND === 'gamble';
export const APP_NAME = IS_GAMBLE_APP ? 'Alea' : 'Synapse'; // renamed 1 Jan 2027 (were Gambling Math Lab / Mnemonic Quant Lab)
export const APP_MARK = IS_GAMBLE_APP ? 'BOLLMAN · DITTMAR' : 'MEMORY · MATHEMATICS · MARKETS';
