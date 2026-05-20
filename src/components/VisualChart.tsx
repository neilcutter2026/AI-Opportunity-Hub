/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UseCaseWithMetrics } from '../types.ts';
import { AlertCircle, CheckCircle2, Circle, Eye, Sparkles } from 'lucide-react';

interface VisualChartProps {
  useCases: UseCaseWithMetrics[];
  onSelectUseCase: (useCase: UseCaseWithMetrics) => void;
}

export default function VisualChart({ useCases, onSelectUseCase }: VisualChartProps) {
  const [hoveredCase, setHoveredCase] = useState<UseCaseWithMetrics | null>(null);

  // We plot use cases inside Feasibility (X-axis, 1-5) and Impact (Y-axis, 1-5)
  // Let's add a minor random jitter so multiple identical ratings don't stack perfectly
  const getCoordinates = (uc: UseCaseWithMetrics) => {
    // Standard coordinates from 0 to 100 based on scale 1-5
    // Margin of 12% on borders so items are fully visible
    const baseF = ((uc.feasibility - 1) / 4) * 76 + 12;
    const baseI = ((uc.impact - 1) / 4) * 76 + 12;
    
    // Quick pseudo-random jitter based on the ID to keep it stable
    const charSum = uc.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const jitterX = ((charSum % 7) - 3) * 1.8; // jitter x
    const jitterY = (((charSum + 13) % 7) - 3) * 1.8; // jitter y

    return {
      x: Math.max(8, Math.min(92, baseF + jitterX)),
      y: Math.max(8, Math.min(92, 100 - baseI + jitterY)), // invert Y for standard math orientation (Y up)
    };
  };

  // State color helper (light modes)
  const getDotColorClass = (recommendation: string) => {
    switch (recommendation) {
      case 'PURSUE':
        return 'fill-emerald-500 stroke-white';
      case 'PILOT':
        return 'fill-indigo-500 stroke-white';
      case 'REFINE':
        return 'fill-amber-500 stroke-white';
      case 'PARK':
      default:
        return 'fill-slate-400 stroke-white';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Dynamic Quadrant Matrix (Left 2 Columns) */}
      <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <div className="flex flex-col">
            <h3 className="text-sm font-semibold tracking-wide text-slate-800 uppercase font-display flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Strategic RIF Evaluation Grid
            </h3>
            <span className="text-xs text-slate-500">Positioning AI use cases by Feasibility (X) vs. Impact (Y)</span>
          </div>
          
          {/* Quick grid legend */}
          <div className="flex flex-wrap gap-2 text-[10px] font-mono">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> PURSUE</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block"></span> PILOT</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span> REFINE</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span> PARK</span>
          </div>
        </div>

        {/* Matrix Scatter Container */}
        <div className="relative flex-1 mt-4 border border-slate-200 bg-slate-50 rounded-lg overflow-hidden min-h-[300px] sm:min-h-[340px]">
          {/* Quadrant backgrounds */}
          {/* Top-Right Quadrant: Pursue (Feas >= 4, Impact >= 4) */}
          <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-emerald-500/[0.015] border-l border-b border-dashed border-slate-200/85 flex items-start justify-end p-2.5 select-none pointer-events-none">
            <span className="text-[9px] font-mono text-emerald-600/40 font-bold tracking-wider uppercase">Quadrant A: Pursue (Quick wins)</span>
          </div>
          
          {/* Middle/Center: Pilot (Acceptable difficulty, medium/high status) */}
          <div className="absolute top-0 left-0 w-[50%] h-[50%] bg-indigo-500/[0.01] border-b border-dashed border-slate-200/85 flex items-start justify-start p-2.5 select-none pointer-events-none">
            <span className="text-[9px] font-mono text-indigo-600/40 font-bold tracking-wider uppercase">Quadrant B: Pilot</span>
          </div>

          {/* Top Left: Refine (High value, very low feasibility) */}
          <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-amber-500/[0.015] border-r border-dashed border-slate-200/85 flex items-end justify-start p-2.5 select-none pointer-events-none">
            <span className="text-[9px] font-mono text-amber-600/40 font-bold tracking-wider uppercase">Quadrant C: Refine (Complex)</span>
          </div>

          {/* Bottom Region: Park (Low impact <= 2) */}
          <div className="absolute bottom-0 right-0 w-[50%] h-[50%] bg-slate-500/[0.01] flex items-end justify-end p-2.5 select-none pointer-events-none">
            <span className="text-[9px] font-mono text-slate-500/40 font-bold tracking-wider uppercase">Quadrant D: Park (De-prioritized)</span>
          </div>

          {/* High utility axis labels inside the box */}
          <div className="absolute left-2.5 top-[50%] -translate-y-1/2 rotate-270 select-none pointer-events-none flex items-center gap-1">
            <span className="text-[9px] font-mono font-semibold tracking-wider text-slate-400 uppercase">Impact (Scale 1–5)</span>
            <span className="text-[9px] font-mono text-slate-400">→</span>
          </div>
          <div className="absolute bottom-2.5 left-[50%] -translate-x-1/2 select-none pointer-events-none flex items-center gap-1">
            <span className="text-[9px] font-mono font-semibold tracking-wider text-slate-400 uppercase">Feasibility (Scale 1–5)</span>
            <span className="text-[9px] font-mono text-slate-400">→</span>
          </div>

          {/* Plotting Layer */}
          <svg className="absolute inset-0 w-full h-full">
            {useCases.map((uc) => {
              const coords = getCoordinates(uc);
              const colorClass = getDotColorClass(uc.recommendation);
              const isHovered = hoveredCase?.id === uc.id;
              
              return (
                <g 
                  key={uc.id}
                  onClick={() => onSelectUseCase(uc)}
                  onMouseEnter={() => setHoveredCase(uc)}
                  onMouseLeave={() => setHoveredCase(null)}
                  className="cursor-pointer group"
                >
                  {/* Outer pulse effect for hovered or selection */}
                  <circle
                    cx={`${coords.x}%`}
                    cy={`${coords.y}%`}
                    r={isHovered ? 15 : 9}
                    className={`fill-indigo-500/0 ${isHovered ? 'fill-indigo-500/10 stroke-indigo-500/20' : 'group-hover:fill-slate-200/30'} transition-all duration-200`}
                  />
                  
                  {/* Main plotted dot */}
                  <circle
                    cx={`${coords.x}%`}
                    cy={`${coords.y}%`}
                    r={isHovered ? 7.5 : 5.5}
                    className={`${colorClass} stroke-2 transition-all duration-250 drop-shadow-sm`}
                  />
                </g>
              );
            })}
          </svg>

          {/* Dynamic Floating Tooltip */}
          {hoveredCase && (
            <div 
              style={{
                left: `${getCoordinates(hoveredCase).x}%`,
                top: `${getCoordinates(hoveredCase).y}%`,
                transform: 'translate(-50%, -115%)'
              }}
              className="absolute pointer-events-none bg-slate-900 text-slate-100 border border-slate-800 p-3 rounded-lg shadow-xl z-20 w-52 text-xs transition-all duration-150"
            >
              <div className="flex justify-between items-start gap-1">
                <span className="font-mono text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                  {hoveredCase.department}
                </span>
                <span className={`text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded font-display ${
                  hoveredCase.recommendation === 'PURSUE' ? 'bg-emerald-500/15 text-emerald-400' :
                  hoveredCase.recommendation === 'PILOT' ? 'bg-indigo-500/15 text-indigo-400' :
                  hoveredCase.recommendation === 'REFINE' ? 'bg-amber-500/15 text-amber-400' :
                  'bg-slate-700 text-slate-300'
                }`}>
                  {hoveredCase.recommendation}
                </span>
              </div>
              <h4 className="font-semibold text-slate-100 mt-1.5 truncate text-[11px] leading-snug">{hoveredCase.title}</h4>
              <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-1.5">
                <span>Score: <strong className="text-white">{hoveredCase.priorityScore}%</strong></span>
                <span>F:{hoveredCase.feasibility} I:{hoveredCase.impact} R:{hoveredCase.reach}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Strategic Insights & Spotlights (Right 1 Column) */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col justify-between shadow-xs">
        <div>
          <h3 className="text-sm font-semibold tracking-wide text-slate-800 uppercase font-display flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Spotlight: Dynamic Quick Wins
          </h3>
          <span className="text-xs text-slate-500">Pursuable opportunities with lowest resistance and absolute impact</span>

          <div className="mt-4 space-y-3 max-h-[240px] overflow-y-auto pr-1">
            {useCases.filter(uc => uc.recommendation === 'PURSUE').slice(0, 3).map((uc) => (
              <div 
                key={uc.id}
                onClick={() => onSelectUseCase(uc)}
                className="group border border-emerald-100 bg-emerald-50/20 hover:bg-emerald-50/60 p-3 rounded-lg cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] uppercase font-mono font-bold text-emerald-600 tracking-wider">
                    {uc.department}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Score: {uc.priorityScore}%</span>
                </div>
                <h4 className="text-xs font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors leading-snug">
                  {uc.title}
                </h4>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {uc.description}
                </p>
              </div>
            ))}
            
            {useCases.filter(uc => uc.recommendation === 'PURSUE').length === 0 && (
              <div className="text-center py-8 text-xs text-slate-400 bg-slate-50 rounded-lg border border-slate-200 border-dashed">
                No active pursue metrics available.
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold text-slate-700 text-[11px]">How can we move REFINE to PURSUE?</p>
                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                  Refine category showcases items with high impact but difficult implementation pipelines. Formulating partnerships or adopting specialized SaaS integrations shifts Refine to Pursue.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
