/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UseCase } from '../types.ts';
import { X, Sparkles, Plus, AlertCircle } from 'lucide-react';

interface AddUseCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newCase: Omit<UseCase, 'id'>) => void;
}

export default function AddUseCaseModal({ isOpen, onClose, onAdd }: AddUseCaseModalProps) {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('IT');
  const [description, setDescription] = useState('');
  const [expectedImpact, setExpectedImpact] = useState('');
  const [suggestedTools, setSuggestedTools] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Default ratings for fresh, ingested opportunities as recommended
  const [reach, setReach] = useState(3);
  const [impact, setImpact] = useState(3);
  const [feasibility, setFeasibility] = useState(3);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg('Please specify a title for the AI use case.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Please provide a short description of the idea.');
      return;
    }

    onAdd({
      title: title.trim(),
      department,
      description: description.trim(),
      expectedImpact: expectedImpact.trim() || undefined,
      suggestedTools: suggestedTools.trim() || undefined,
      reach,
      impact,
      feasibility,
      isCustom: true
    });

    // Reset state fields
    setTitle('');
    setDepartment('IT');
    setDescription('');
    setExpectedImpact('');
    setSuggestedTools('');
    setReach(3);
    setImpact(3);
    setFeasibility(3);

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop backdrop blur */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog Content */}
      <form 
        onSubmit={handleSubmit}
        className="relative bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xl w-full max-w-lg z-10 flex flex-col max-h-[90vh]"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-105 bg-slate-50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-800 uppercase font-display">
              Ingest New AI Opportunity
            </h2>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input Form Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Opportunity Title <span className="text-indigo-600 font-bold">*</span>
            </label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Auto-Generated Customer Sentiment Summaries"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none placeholder:text-slate-400"
              required
            />
          </div>

          {/* Department selector */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Department Role <span className="text-indigo-600 font-bold">*</span>
            </label>
            <select 
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full bg-slate-55 border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="IT">💻 Information Technology (IT)</option>
              <option value="HR">🤝 Human Resources (HR)</option>
              <option value="Finance">📊 Finance & Accounting</option>
              <option value="Customer Support">🎧 Customer Support</option>
              <option value="Marketing">🎯 Marketing</option>
              <option value="Other">💡 General / Other</option>
            </select>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Description <span className="text-indigo-600 font-bold">*</span>
            </label>
            <textarea 
              value={description}
              rows={3}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize the core application logic, where AI brings value, and typical problem statement solved."
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none resize-none leading-relaxed placeholder:text-slate-400"
              required
            />
          </div>

          {/* Expected Outcome */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Expected Impact / Efficiency Savings (Optional)
            </label>
            <input 
              type="text" 
              value={expectedImpact}
              onChange={(e) => setExpectedImpact(e.target.value)}
              placeholder="e.g. Cut review time by 40%, save 480 hours/year"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none placeholder:text-slate-400"
            />
          </div>

          {/* Suggested tools */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Suggested AI Ecosystem Tools (Optional)
            </label>
            <input 
              type="text" 
              value={suggestedTools}
              onChange={(e) => setSuggestedTools(e.target.value)}
              placeholder="e.g. Gemini Pro, LangChain RAG, custom OCR"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none placeholder:text-slate-400"
            />
          </div>

          {/* Preloaded Base Rating Info */}
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[11px] text-slate-500 leading-normal flex items-start gap-2.5">
            <Plus className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-700">Initial Benchmarks</p>
              <p className="text-slate-500 mt-1">
                Your new idea launches with a baseline RIF evaluation (Reach=3, Impact=3, Feasibility=3). You can refine these scores dynamically by using the slider controls on the dashboard.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 font-mono">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-2 hover:bg-slate-105 text-slate-600 rounded-lg text-xs transition-colors border border-slate-200 bg-white font-semibold"
          >
            Cancel
          </button>
          <button 
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            Submit Idea
          </button>
        </div>
      </form>
    </div>
  );
}
