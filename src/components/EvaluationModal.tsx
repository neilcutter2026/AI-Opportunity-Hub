/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UseCaseWithMetrics, calculatePriorityScore, getRecommendation } from '../types.ts';
import { X, Sliders, CheckCircle, PlaySquare, HelpCircle, AlertTriangle, ShieldCheck, Trash2, RotateCcw } from 'lucide-react';

interface EvaluationModalProps {
  useCase: UseCaseWithMetrics | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updated: UseCaseWithMetrics) => void;
  onDelete?: (id: string) => void;
}

export default function EvaluationModal({ useCase, isOpen, onClose, onUpdate, onDelete }: EvaluationModalProps) {
  const [reach, setReach] = useState(3);
  const [impact, setImpact] = useState(3);
  const [feasibility, setFeasibility] = useState(3);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [expectedImpact, setExpectedImpact] = useState('');
  const [suggestedTools, setSuggestedTools] = useState('');
  const [department, setDepartment] = useState('IT');

  // Load usecase details whenever they change
  useEffect(() => {
    if (useCase) {
      setReach(useCase.reach);
      setImpact(useCase.impact);
      setFeasibility(useCase.feasibility);
      setTitle(useCase.title);
      setDescription(useCase.description);
      setExpectedImpact(useCase.expectedImpact || '');
      setSuggestedTools(useCase.suggestedTools || '');
      setDepartment(useCase.department);
    }
  }, [useCase]);

  if (!isOpen || !useCase) return null;

  // Real-time calculated values
  const currentScore = calculatePriorityScore(reach, impact, feasibility);
  const currentRecommendation = getRecommendation(impact, feasibility);

  const handleSliderChange = (type: 'reach' | 'impact' | 'feasibility', val: number) => {
    let newReach = reach;
    let newImpact = impact;
    let newFeasibility = feasibility;

    if (type === 'reach') { setReach(val); newReach = val; }
    if (type === 'impact') { setImpact(val); newImpact = val; }
    if (type === 'feasibility') { setFeasibility(val); newFeasibility = val; }

    const calculatedScore = calculatePriorityScore(newReach, newImpact, newFeasibility);
    const recommendation = getRecommendation(newImpact, newFeasibility);

    // Dynamic, interactive real-time callback update so the list updates live as screen adjustments happen
    onUpdate({
      ...useCase,
      reach: newReach,
      impact: newImpact,
      feasibility: newFeasibility,
      title,
      description,
      expectedImpact,
      suggestedTools,
      department,
      priorityScore: calculatedScore,
      recommendation
    });
  };

  const handleFieldChange = (field: string, val: string) => {
    if (field === 'title') setTitle(val);
    if (field === 'description') setDescription(val);
    if (field === 'expectedImpact') setExpectedImpact(val);
    if (field === 'suggestedTools') setSuggestedTools(val);
    if (field === 'department') setDepartment(val);

    onUpdate({
      ...useCase,
      reach,
      impact,
      feasibility,
      title: field === 'title' ? val : title,
      description: field === 'description' ? val : description,
      expectedImpact: field === 'expectedImpact' ? val : expectedImpact,
      suggestedTools: field === 'suggestedTools' ? val : suggestedTools,
      department: field === 'department' ? val : department,
      priorityScore: currentScore,
      recommendation: currentRecommendation
    });
  };

  const handleDelete = () => {
    if (onDelete && confirm('Are you sure you want to delete this AI opportunity from the catalog?')) {
      onDelete(useCase.id);
      onClose();
    }
  };

  // Recommendation specific label maps
  const recBadgeMap = {
    PURSUE: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      label: '🚀 Pursue (High-Value Quick Win)',
      desc: 'Top priority. Off-the-shelf software or plug-and-play APIs delivering rapid, high strategic returns with minimum technical setup.',
      icon: CheckCircle
    },
    PILOT: {
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      label: '🔬 Pilot & Test (Validation Phase)',
      desc: 'Solid opportunity. Build a small prototype or launch a phased pilot to confirm accuracy and secure workflow validation.',
      icon: PlaySquare
    },
    REFINE: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      label: '⚙️ Refine Scope (Optimize Implementation)',
      desc: 'Action needed. High strategic business value but complex custom R&D or missing legacy pipelines. Redefine scope to reduce resistance.',
      icon: AlertTriangle
    },
    PARK: {
      bg: 'bg-slate-100 text-slate-600 border-slate-200',
      label: '💤 Park (De-prioritized)',
      desc: 'Save for later. Minor convenience or negligible returns. Do not commit valuable engineering bandwidth right now.',
      icon: HelpCircle
    }
  };

  const rec = recBadgeMap[currentRecommendation] || recBadgeMap.PARK;
  const RecIcon = rec.icon;

  const scoreColorClass = 
    currentScore >= 75 ? 'text-emerald-600' :
    currentScore >= 50 ? 'text-indigo-600' :
    currentScore >= 35 ? 'text-amber-600' :
    'text-slate-500';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Body */}
      <div className="relative w-full max-w-xl bg-slate-50 border-l border-slate-200 h-full flex flex-col shadow-2xl z-10 overflow-y-auto">
        
        {/* Header toolbar */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200/70 bg-white">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-800 uppercase font-display">
              Evaluation & RIF Engine
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic calculation banner */}
        <div className="p-6 bg-white border-b border-slate-150 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="md:col-span-2 space-y-1">
            <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Strategic Destination</span>
            <div className={`text-xs font-semibold px-2.5 py-1 rounded inline-flex items-center gap-1.5 border ${rec.bg} w-full md:w-auto`}>
              <RecIcon className="w-3.5 h-3.5" />
              <span>{rec.label}</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug pt-1">{rec.desc}</p>
          </div>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col items-center justify-center text-center">
            <span className="text-[9px] uppercase font-mono text-slate-400 tracking-wider">Priority Index</span>
            <span className={`text-3xl font-extrabold font-mono transition-colors duration-200 mt-1 ${scoreColorClass}`}>
              {currentScore}%
            </span>
            <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                style={{ width: `${currentScore}%` }}
                className={`h-full bg-indigo-600 transition-all duration-300 ${
                  currentScore >= 75 ? 'bg-emerald-500' :
                  currentScore >= 50 ? 'bg-indigo-650' :
                  currentScore >= 35 ? 'bg-amber-500' :
                  'bg-slate-500'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Edit fields & Sliders body */}
        <div className="p-6 flex-1 space-y-6">
          
          {/* RIF Interactive Sliders Container */}
          <div className="space-y-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 mb-2">
              RIF Rating Criteria (1 to 5)
            </h3>

            {/* Scale: Reach */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-555 text-center flex items-center justify-center font-bold">R</span>
                  Reach
                </span>
                <span className="font-mono text-indigo-600 font-bold">{reach}/5</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="5" 
                step="1"
                value={reach}
                onChange={(e) => handleSliderChange('reach', parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer accent-indigo-650"
              />
              <p className="text-[10px] text-slate-500 font-mono italic">
                {reach === 1 && "1: Micro-team / <5% penetration"}
                {reach === 2 && "2: Local team / 5-15% helpfulness"}
                {reach === 3 && "3: Dynamic Division / Departmental scope"}
                {reach === 4 && "4: Broad Scale / Cross-functional groups"}
                {reach === 5 && "5: Enterprise-wide / External customer engagement"}
              </p>
            </div>

            {/* Scale: Impact */}
            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-555 text-center flex items-center justify-center font-bold">I</span>
                  Expected Impact (Value × 2 Weight)
                </span>
                <span className="font-mono text-indigo-600 font-bold">{impact}/5</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="5" 
                step="1"
                value={impact}
                onChange={(e) => handleSliderChange('impact', parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer accent-indigo-655"
              />
              <p className="text-[10px] text-slate-500 font-mono italic">
                {impact === 1 && "1: Minor convenience / negligible automation value"}
                {impact === 2 && "2: Small timesavers / simple cosmetic convenience"}
                {impact === 3 && "3: Measured value / distinct quality improvement"}
                {impact === 4 && "4: Major productivity leaps / dozens of hours liberated"}
                {impact === 5 && "5: Massive, undeniable ROI / enterprise structural catalyst"}
              </p>
            </div>

            {/* Scale: Feasibility */}
            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-555 text-center flex items-center justify-center font-bold">F</span>
                  Technical Feasibility (Ease × 2 Weight)
                </span>
                <span className="font-mono text-indigo-600 font-bold">{feasibility}/5</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="5" 
                step="1"
                value={feasibility}
                onChange={(e) => handleSliderChange('feasibility', parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer accent-indigo-655"
              />
              <p className="text-[10px] text-slate-500 font-mono italic">
                {feasibility === 1 && "1: Custom neural net training / no available APIs / risky R&D"}
                {feasibility === 2 && "2: Extensive pipeline rewrites / complex database integration"}
                {feasibility === 3 && "3: Requires specialized configuration or vector RAG tuning"}
                {feasibility === 4 && "4: Off-the-shelf wrappers / straightforward API calls"}
                {feasibility === 5 && "5: Plug-and-play SaaS integration / fully-established off-the-shelf software"}
              </p>
            </div>
          </div>

          {/* Use Case Details Form */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
              Opportunity Metadata
            </h3>

            {/* Title field */}
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none shadow-inner"
              />
            </div>

            {/* Department field */}
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">Department Role</label>
              <select 
                value={department}
                onChange={(e) => handleFieldChange('department', e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none cursor-pointer shadow-inner"
              >
                <option value="IT">💻 Information Technology (IT)</option>
                <option value="HR">🤝 Human Resources (HR)</option>
                <option value="Finance">📊 Finance & Accounting</option>
                <option value="Customer Support">🎧 Customer Support</option>
                <option value="Marketing">🎯 Marketing</option>
                <option value="Other">💡 General/Other</option>
              </select>
            </div>

            {/* Description field */}
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">Description</label>
              <textarea 
                value={description}
                rows={4}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none resize-none leading-relaxed shadow-inner"
              />
            </div>

            {/* Expected outcome field */}
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">Expected Outcome / Business Impact (Optional)</label>
              <input 
                type="text" 
                value={expectedImpact}
                onChange={(e) => handleFieldChange('expectedImpact', e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none shadow-inner"
                placeholder="e.g. Free up 2 hours per day per manager"
              />
            </div>

            {/* Suggested tools field */}
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">Suggested Ecosystem Tools (Optional)</label>
              <input 
                type="text" 
                value={suggestedTools}
                onChange={(e) => handleFieldChange('suggestedTools', e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none shadow-inner"
                placeholder="e.g. ChatGPT Enterprise, Gemini Sandbox"
              />
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-5 border-t border-slate-200/80 bg-slate-100/50 flex justify-between items-center">
          <button 
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-2 rounded-lg border border-rose-200 transition-all font-mono font-semibold"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Opportunity
          </button>

          <button 
            onClick={onClose}
            className="px-4 py-2 text-xs bg-indigo-650 hover:bg-indigo-600 text-white font-semibold rounded-lg shadow-xs transition-colors font-mono cursor-pointer"
          >
            Save & Sync Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
