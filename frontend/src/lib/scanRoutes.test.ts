import { describe, expect, it } from 'vitest';
import { isNewScanRoute } from './scanRoutes';

describe('isNewScanRoute', () => {
  it('returns true when scanId is new', () => {
    expect(isNewScanRoute('new', '/projects/1/scans/new')).toBe(true);
  });

  it('returns true when scanId is missing but pathname ends with /scans/new', () => {
    expect(isNewScanRoute(undefined, '/projects/1/scans/new')).toBe(true);
  });

  it('returns false for an existing scan', () => {
    expect(isNewScanRoute('42', '/projects/1/scans/42')).toBe(false);
  });
});