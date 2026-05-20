/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UseCaseWithMetrics } from '../types.ts';
import { Briefcase, Sliders, ArrowUpRight, Cpu, Star, TrendingUp } from 'lucide-react';

interface UseCaseCardProps {
  useCase: UseCaseWithMetrics;
  onSelect: (useCase: UseCaseWithMetrics) => void;
  key?: string | number;
}

export default function UseCaseCard({ useCase, onSelect }: UseCaseCardProps) {
  // Recommendation branding maps
  const tagColorsObj = {
    PURSUE: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      label: '🚀 Pursue (Quick Win)',
      glow: 'shadow-xs hover:shadow-sm'
    },
    PILOT: {
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      label: '🔬 Pilot & Scale',
      glow: 'shadow-xs hover:shadow-sm'
    },
    REFINE: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      label: '⚙️ Refine Scope',
      glow: 'shadow-xs hover:shadow-sm'
    },
    PARK: {
      bg: 'bg-slate-100 text-slate-600 border-slate-200',
      label: '💤 Parked Idea',
      glow: 'opacity-75'
    }
  };

  const tag = tagColorsObj[useCase.recommendation] || tagColorsObj.PARK;

  const departmentIconsObj: { [key: string]: string } = {
    'IT': '💻',
    'HR': '🤝',
    'Finance': '📊',
    'Customer Support': '🎧',
    'Marketing': '🎯'
  };

  const deptIcon = departmentIconsObj[useCase.department] || '💡';

  return (
    <div 
      onClick={() => onSelect(useCase)}
      className={`group bg-white border border-slate-200/90 hover:border-indigo-400 rounded-xl p-5 cursor-pointer hover:shadow-md transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${tag.glow}`}
    >
      {/* Background radial highlight */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none duration-500" />

      <div>
        {/* Header line */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <span className="text-sm" role="img" aria-label={useCase.department}>
              {deptIcon}
            </span>
            <span className="text-xs font-mono font-semibold tracking-wider text-slate-400 uppercase">
              {useCase.department}
            </span>
          </div>

          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border tracking-wide uppercase ${tag.bg}`}>
            {tag.label}
          </span>
        </div>

        {/* Title */}
        <h4 className="text-sm font-semibold tracking-tight text-slate-850 group-hover:text-indigo-600 transition-colors line-clamp-1 mb-2 font-display">
          {useCase.title}
        </h4>

        {/* Description */}
        <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mb-4">
          {useCase.description}
        </p>
      </div>

      <div>
        {/* Expected Impact (if present) */}
        {useCase.expectedImpact && (
          <div className="mb-4 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
            <span className="text-[10px] font-medium text-slate-400 block mb-1 font-mono uppercase tracking-wide">
              Expected Outcome
            </span>
            <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
              {useCase.expectedImpact}
            </p>
          </div>
        )}

        {/* Horizontal ratings bar */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-1 bg-slate-900/0">
          {/* Scoring numbers */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wide">Reach</span>
              <span className="text-xs font-semibold text-slate-700 font-mono">{useCase.reach}/5</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wide">Impact</span>
              <span className="text-xs font-semibold text-slate-700 font-mono">{useCase.impact}/5</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wide">Feas.</span>
              <span className="text-xs font-semibold text-slate-700 font-mono">{useCase.feasibility}/5</span>
            </div>
          </div>

          {/* Aggregate priority score display */}
          <div className="text-right flex items-center gap-1.5 bg-slate-50/80 p-1.5 rounded-lg border border-slate-100">
            <div className="flex flex-col align-right justify-right mr-1">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wide text-right">Priority</span>
              <span className="text-xs font-bold text-slate-800 font-mono text-right">{useCase.priorityScore}%</span>
            </div>
            <div className="w-8 h-8 rounded bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
