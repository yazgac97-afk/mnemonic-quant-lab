// Zoom in / out (27 Dec 2026): fixed steps, clamped, 100% reset.
import { describe, it, expect } from 'vitest';
import { nextZoom, clampZoom, ZOOM_MIN, ZOOM_MAX } from '../src/core/zoom';

describe('zoom steps', () => {
  it('steps up and down through the fixed levels', () => {
    expect(nextZoom(1, 1)).toBe(1.1);
    expect(nextZoom(1, -1)).toBe(0.9);
    expect(nextZoom(1.17, 1)).toBe(1.25); // after a pinch, snaps to the next level
    expect(nextZoom(1.17, -1)).toBe(1.1);
  });
  it('stays inside 50%–200%', () => {
    expect(nextZoom(ZOOM_MAX, 1)).toBe(ZOOM_MAX);
    expect(nextZoom(ZOOM_MIN, -1)).toBe(ZOOM_MIN);
    expect(clampZoom(5)).toBe(2);
    expect(clampZoom(0.1)).toBe(0.5);
  });
});
