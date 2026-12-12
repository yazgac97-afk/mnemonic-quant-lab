/** A labelled point inside a lesson: who stands behind it (see data/books/types.ts). */
import type { L } from '../../i18n/core';

export type ClaimKind = 'a' | 'r' | 'n';
export interface Claim { k: ClaimKind; md: L }
