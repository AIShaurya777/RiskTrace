import type { ScanResponse, VulnerabilityResponse } from '../types';
import { SeverityBadge } from './SeverityBadge';

interface RiskSummaryProps {
  scan: ScanResponse;
  vulnerabilities: VulnerabilityResponse[];
}

export function RiskSummary({ scan, vulnerabilities }: RiskSummaryProps) {
  
  const severityCounts: Record<string, number> = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };

  for (const vuln of vulnerabilities) {
    const sev = vuln.severity.toUpperCase();
    if (sev in severityCounts) {
      severityCounts[sev]++;
    }
  }

  const kevCount = vulnerabilities.filter((v) => v.isKev).length;

  const summaryItems = [
    {
      label: 'Risk Score',
      value: scan.riskScore !== null ? String(scan.riskScore) : '-',
    },
    {
      label: 'Risk Level',
      value: scan.riskLevel || '-',
      badge: scan.riskLevel ? true : false,
    },
    {
      label: 'Dependencies',
      value: String(scan.dependencyCount),
    },
    {
      label: 'Vulnerable',
      value: String(scan.vulnerableDependencyCount),
    },
    {
      label: 'KEV Exploited (ML)',
      value: String(kevCount),
      highlight: kevCount > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Risk Overview Card */}
      <div className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 pb-3 border-b border-gray-100">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Risk Summary
            </h2>
            <p className="text-xs text-indigo-600 font-medium mt-0.5">
              Machine Learning Prioritized (XGBoost CISA KEV Engine)
            </p>
          </div>
          <div className="mt-2 sm:mt-0 flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
              ROC-AUC 95.24%
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
              Threshold 0.6087
            </span>
          </div>
        </div>

        {kevCount > 0 && (
          <div className="mb-5 p-3 rounded-md bg-red-50 border border-red-200 flex items-start gap-2.5">
            <span className="text-red-600 text-base leading-none mt-0.5">⚠️</span>
            <div className="text-xs text-red-800">
              <span className="font-semibold">{kevCount} Active Exploitation Pattern(s) Flagged:</span> The XGBoost classifier identified vulnerabilities matching confirmed CISA Known Exploited Vulnerabilities (KEV) signatures. Immediate patch triage recommended.
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {summaryItems.map((item) => (
            <div key={item.label} className="text-center p-2 rounded-md hover:bg-gray-50 transition-colors">
              <div className={`text-2xl font-semibold ${item.highlight ? 'text-red-600 font-bold' : 'text-gray-900'}`}>
                {item.badge && scan.riskLevel ? (
                  <SeverityBadge severity={scan.riskLevel} variant="risk" />
                ) : (
                  item.value
                )}
              </div>
              <div className="text-xs text-gray-500 mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {}
      {vulnerabilities.length > 0 && (
        <div className="border border-gray-200 rounded-lg p-6">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
            Severity Summary
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(severityCounts).map(([severity, count]) => (
              <div key={severity} className="flex items-center justify-between p-3 rounded-md border border-gray-100">
                <SeverityBadge severity={severity} />
                <span className="text-lg font-semibold text-gray-900 ml-3">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
