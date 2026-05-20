/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UseCaseWithMetrics } from '../types.ts';
import { CheckCircle, AlertCircle, PlayCircle, HelpCircle, FileText } from 'lucide-react';

interface MetricCardsProps {
  useCases: UseCaseWithMetrics[];
  onSelectStatus: (status: string | null) => void;
  selectedStatus: string | null;
}

export default function MetricCards({ useCases, onSelectStatus, selectedStatus }: MetricCardsProps) {
  const total = useCases.length;
  
  const counts = {
    PURSUE: useCases.filter((uc) => uc.recommendation === 'PURSUE').length,
    PILOT: useCases.filter((uc) => uc.recommendation === 'PILOT').length,
    REFINE: useCases.filter((uc) => uc.recommendation === 'REFINE').length,
    PARK: useCases.filter((uc) => uc.recommendation === 'PARK').length,
  };

  const avgPriority = total > 0 
    ? Math.round(useCases.reduce((acc, uc) => acc + uc.priorityScore, 0) / total) 
    : 0;

  const cardConfig = [
    {
      key: 'PURSUE',
      label: 'Pursue',
      description: 'Quick Wins',
      count: counts.PURSUE,
      colorClass: 'border-slate-200 bg-white text-slate-800 hover:border-emerald-200 hover:shadow-sm',
      activeColorClass: 'ring-2 ring-emerald-500/40 bg-emerald-50 border-emerald-400 text-emerald-950 shadow-sm',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200/50',
      icon: CheckCircle,
      helperText: 'Feas. ≥ 4 & Imp. ≥ 4'
    },
    {
      key: 'PILOT',
      label: 'Pilot',
      description: 'Test & Scale',
      count: counts.PILOT,
      colorClass: 'border-slate-200 bg-white text-slate-800 hover:border-indigo-200 hover:shadow-sm',
      activeColorClass: 'ring-2 ring-indigo-500/40 bg-indigo-50 border-indigo-400 text-indigo-950 shadow-sm',
      badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200/50',
      icon: PlayCircle,
      helperText: 'Feas. ≥ 3 & Imp. ≥ 3'
    },
    {
      key: 'REFINE',
      label: 'Refine',
      description: 'Needs Alignment',
      count: counts.REFINE,
      colorClass: 'border-slate-200 bg-white text-slate-800 hover:border-amber-200 hover:shadow-sm',
      activeColorClass: 'ring-2 ring-amber-500/40 bg-amber-50 border-amber-400 text-amber-950 shadow-sm',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200/50',
      icon: AlertCircle,
      helperText: 'Imp. ≥ 4 & Feas. ≤ 2'
    },
    {
      key: 'PARK',
      label: 'Park',
      description: 'De-prioritized',
      count: counts.PARK,
      colorClass: 'border-slate-200 bg-white text-slate-800 hover:border-slate-350 hover:shadow-sm',
      activeColorClass: 'ring-2 ring-slate-400 bg-slate-100 border-slate-400 text-slate-900 shadow-sm',
      badgeClass: 'bg-slate-200/70 text-slate-700 border-slate-300',
      icon: HelpCircle,
      helperText: 'Impact ≤ 2'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* Overview Stat Card */}
      <div 
        onClick={() => onSelectStatus(null)}
        className={`flex flex-col justify-between p-5 rounded-xl border transition-all duration-250 cursor-pointer ${
          selectedStatus === null 
            ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-400/20 text-indigo-950 shadow-sm' 
            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm text-slate-800'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className={`text-[10px] font-mono tracking-wider uppercase ${selectedStatus === null ? 'text-indigo-700 font-semibold' : 'text-slate-400'}`}>Total Logged</span>
          <FileText className={`w-4 h-4 ${selectedStatus === null ? 'text-indigo-600' : 'text-slate-400'}`} />
        </div>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-3xl font-bold font-display tracking-tight text-slate-900">{total}</span>
          <span className="text-xs text-slate-500">opportunities</span>
        </div>
        <div className="mt-4 text-xs flex items-center justify-between border-t border-slate-100 pt-2 text-slate-500">
          <span>Avg Priority Score</span>
          <span className="font-mono bg-indigo-100 px-2 py-0.5 rounded text-indigo-700 font-medium">{avgPriority}%</span>
        </div>
      </div>

      {/* RIF Quadrant Cards */}
      {cardConfig.map((card) => {
        const Icon = card.icon;
        const isActive = selectedStatus === card.key;
        return (
          <div
            key={card.key}
            onClick={() => onSelectStatus(isActive ? null : card.key)}
            className={`flex flex-col justify-between p-5 rounded-xl border transition-all duration-250 cursor-pointer ${
              isActive ? card.activeColorClass : card.colorClass
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-mono tracking-wider uppercase ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>{card.description}</span>
              <Icon className={`w-4 h-4 ${isActive ? 'opacity-100' : 'opacity-60 text-slate-500'}`} />
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-display tracking-tight text-slate-900">{card.count}</span>
              <span className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold tracking-wide uppercase align-middle ${
                isActive ? 'bg-white/60 border-current' : 'bg-slate-50 border-slate-100 text-slate-500'
              }`}>
                {card.label}
              </span>
            </div>
            <div className={`mt-4 text-[10px] flex justify-between items-center border-t pt-2 ${
              isActive ? 'border-current/10 text-slate-700' : 'border-slate-100 text-slate-500'
            }`}>
              <span className="font-mono text-slate-400">{card.helperText}</span>
              <span className="font-medium">
                {total > 0 ? Math.round((card.count / total) * 100) : 0}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
