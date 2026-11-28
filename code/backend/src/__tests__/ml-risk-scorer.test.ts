import { describe, it, expect } from 'vitest';
import { MLRiskScorer } from '../services/risk/ml-risk-scorer.js';
import { NormalizedVulnerability } from '../types/index.js';

describe('MLRiskScorer (XGBoost KEV Prioritizer)', () => {
  const scorer = new MLRiskScorer('http://127.0.0.1:9999'); // Non-existent URL to test offline calibrated fallback

  function makeVuln(id: string, severity: string, cvss: number, summary = 'Vulnerability description'): NormalizedVulnerability {
    return {
      id,
      package: '@org/sample-package',
      severity: severity as NormalizedVulnerability['severity'],
      cvss,
      summary,
      fixedVersions: ['1.2.3'],
    };
  }

  it('should return score 0 and LOW for empty vulnerabilities', async () => {
    const result = await scorer.calculateScore([]);
    expect(result.score).toBe(0);
    expect(result.level).toBe('LOW');
    expect(result.kevCount).toBe(0);
    expect(result.modelName).toBe('RiskTrace XGBoost KEV Classifier');
  });

  it('should evaluate and flag high-risk CRITICAL CVE with KEV profile', async () => {
    const vuln = makeVuln('CVE-2022-22965', 'CRITICAL', 9.8, 'Spring Framework RCE vulnerability');
    const result = await scorer.calculateScore([vuln]);

    expect(vuln.kevScore).toBeDefined();
    expect(vuln.kevScore).toBeGreaterThan(0.60);
    expect(vuln.isKev).toBe(true);
    expect(vuln.modelPrediction).toBe('KEV-like');
    expect(result.kevCount).toBe(1);
    expect(result.level).toBe('CRITICAL');
  });

  it('should classify standard low/medium vulnerability as Standard non-KEV', async () => {
    const vuln = makeVuln('CVE-2023-11111', 'LOW', 3.1, 'Minor denial of service');
    const result = await scorer.calculateScore([vuln]);

    expect(vuln.kevScore).toBeDefined();
    expect(vuln.kevScore).toBeLessThan(0.60);
    expect(vuln.isKev).toBe(false);
    expect(vuln.modelPrediction).toBe('Standard');
    expect(result.kevCount).toBe(0);
  });
});
