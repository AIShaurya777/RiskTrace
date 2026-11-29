import { Fragment, useState } from 'react';
import type { DependencyResponse, VulnerabilityResponse } from '../types';
import { SeverityBadge } from './SeverityBadge';
import { VulnerabilityDetails } from './VulnerabilityDetails';

interface DependencyTableProps {
  dependencies: DependencyResponse[];
  vulnerabilities: VulnerabilityResponse[];
}

export function DependencyTable({ dependencies, vulnerabilities }: DependencyTableProps) {
  const [expandedPackage, setExpandedPackage] = useState<string | null>(null);

  if (dependencies.length === 0) {
    return (
      <div className="border border-gray-200 rounded-lg p-6">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
          Dependencies
        </h2>
        <p className="text-sm text-gray-500">No dependencies detected.</p>
      </div>
    );
  }

  const sorted = [...dependencies].sort((a, b) => {
    if (a.vulnerabilityCount !== b.vulnerabilityCount) {
      return b.vulnerabilityCount - a.vulnerabilityCount;
    }
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="border border-gray-200 rounded-lg p-6">
      <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
        Dependencies ({dependencies.length})
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] table-fixed text-sm">
          <colgroup>
            <col className="w-[32%]" />
            <col className="w-[14%]" />
            <col className="w-[13%]" />
            <col className="w-[9%]" />
            <col className="w-[17%]" />
            <col className="w-[15%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Package</th>
              <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Version</th>
              <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Ecosystem</th>
              <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Direct</th>
              <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Vulnerabilities</th>
              <th className="text-left py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((dep) => {
              const isExpanded = expandedPackage === dep.name;
              const hasVulnerabilities = dep.vulnerabilityCount > 0;
              const hasKev = vulnerabilities.some((v) => v.package === dep.name && v.isKev);

              return (
                <Fragment key={dep.id}>
                  <tr
                    className={`border-b border-gray-100 align-top ${hasVulnerabilities ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                    onClick={() => {
                      if (hasVulnerabilities) {
                        setExpandedPackage(isExpanded ? null : dep.name);
                      }
                    }}
                  >
                    <td className="py-3 pr-4 font-mono text-gray-900 break-all">{dep.name}</td>
                    <td className="py-3 pr-4 font-mono text-gray-600 break-all">{dep.version || '-'}</td>
                    <td className="py-3 pr-4 text-gray-600 break-words">{dep.ecosystem}</td>
                    <td className="py-3 pr-4 text-gray-600">{dep.direct ? 'Yes' : 'No'}</td>
                    <td className={`py-3 pr-4 ${hasVulnerabilities ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                      {dep.vulnerabilityCount}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {dep.highestSeverity ? (
                          <SeverityBadge severity={dep.highestSeverity} />
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                        {hasKev && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white uppercase tracking-wider">
                            KEV
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${dep.id}-details`}>
                      <td colSpan={6} className="pb-3">
                        <VulnerabilityDetails
                          vulnerabilities={vulnerabilities}
                          packageName={dep.name}
                          onClose={() => setExpandedPackage(null)}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}