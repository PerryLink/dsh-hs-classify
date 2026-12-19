import { describe, it, expect } from 'vitest';
import { runHsClassifyCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-hs-classify v2 compliance', () => {
  it('blocks malformed HS code and enforces offlineOnly', () => {
    const res = runHsClassifyCheckV2(
      { docId: 'HS-1', text: 'Lithium cell', fields: { hsCode: '850760' } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
