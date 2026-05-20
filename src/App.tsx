/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UseCase, UseCaseWithMetrics, calculatePriorityScore, getRecommendation } from './types.ts';
import { INITIAL_USE_CASES } from './data.ts';

// Modular child components
import MetricCards from './components/MetricCards.tsx';
import VisualChart from './components/VisualChart.tsx';
import UseCaseCard from './components/UseCaseCard.tsx';
import EvaluationModal from './components/EvaluationModal.tsx';
import AddUseCaseModal from './components/AddUseCaseModal.tsx';

// Icons
import { 
  Search, 
  RotateCcw, 
  Plus, 
  Sparkles, 
  LayoutGrid, 
  List, 
  SlidersHorizontal, 
  Lightbulb, 
  Building2, 
  FileCheck,
  CheckCircle2,
  Trash2
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'ai-opportunity-hub-cases-v1';

export default function App() {
  // --- Core State ---
  const [useCases, setUseCases] = useState<UseCaseWithMetrics[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeUseCase, setActiveUseCase] = useState<UseCaseWithMetrics | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // --- Initial Mount & Loading ---
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UseCase[];
        const mapped = parsed.map((uc) => ({
          ...uc,
          priorityScore: calculatePriorityScore(uc.reach, uc.impact, uc.feasibility),
          recommendation: getRecommendation(uc.impact, uc.feasibility),
        }));
        setUseCases(mapped);
      } catch (e) {
        console.error("Error loading cached AI opportunities:", e);
        loadDefaultDataset();
      }
    } else {
      loadDefaultDataset();
    }
  }, []);

  const loadDefaultDataset = () => {
    const mapped = INITIAL_USE_CASES.map((uc) => ({
      ...uc,
      priorityScore: calculatePriorityScore(uc.reach, uc.impact, uc.feasibility),
      recommendation: getRecommendation(uc.impact, uc.feasibility),
    }));
    setUseCases(mapped);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_USE_CASES));
  };

  const handleResetToDefault = () => {
    if (confirm('Are you sure you want to reset the use case library back to the default 25 standard departmental quick wins? Any custom opportunities will be removed.')) {
      loadDefaultDataset();
      setSelectedStatus(null);
      setSelectedDept(null);
      setSearchQuery('');
    }
  };

  // --- Persistence & CRUD Updates ---
  const saveToLocalStorage = (updatedList: UseCaseWithMetrics[]) => {
    // Save only baseline fields (sanitize derived metrics to avoid storage blooming)
    const baseline: UseCase[] = updatedList.map(({ id, title, department, description, expectedImpact, suggestedTools, reach, impact, feasibility, isCustom }) => ({
      id, title, department, description, expectedImpact, suggestedTools, reach, impact, feasibility, isCustom
    }));
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(baseline));
  };

  const handleUpdateUseCase = (updated: UseCaseWithMetrics) => {
    const newList = useCases.map((uc) => (uc.id === updated.id ? updated : uc));
    setUseCases(newList);
    saveToLocalStorage(newList);
    
    // Maintain active select reference if currently viewing
    if (activeUseCase && activeUseCase.id === updated.id) {
      setActiveUseCase(updated);
    }
  };

  const handleDeleteUseCase = (id: string) => {
    const newList = useCases.filter((uc) => uc.id !== id);
    setUseCases(newList);
    saveToLocalStorage(newList);
    setActiveUseCase(null);
  };

  const handleAddUseCase = (newPayload: Omit<UseCase, 'id'>) => {
    const generatedId = `custom-${Date.now()}`;
    const fresh: UseCaseWithMetrics = {
      ...newPayload,
      id: generatedId,
      priorityScore: calculatePriorityScore(newPayload.reach, newPayload.impact, newPayload.feasibility),
      recommendation: getRecommendation(newPayload.impact, newPayload.feasibility),
    };

    const newList = [fresh, ...useCases];
    setUseCases(newList);
    saveToLocalStorage(newList);
  };

  // --- Advanced Filtering Engine ---
  const filteredUseCases = useCases.filter((uc) => {
    // Search query check
    const matchesSearch = 
      uc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      uc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (uc.suggestedTools && uc.suggestedTools.toLowerCase().includes(searchQuery.toLowerCase()));

    // Strategic recommendation status check
    const matchesStatus = selectedStatus ? uc.recommendation === selectedStatus : true;

    // Department match check
    const matchesDept = selectedDept ? uc.department === selectedDept : true;

    return matchesSearch && matchesStatus && matchesDept;
  });

  const departments = ['IT', 'HR', 'Finance', 'Customer Support', 'Marketing', 'Other'];

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen pb-16">
      
      {/* Visual Navigation Header */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-40 transition-colors shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          
          {/* Logo Title */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-slate-950 shadow-md shadow-indigo-500/10 ring-2 ring-indigo-100">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold font-display tracking-tight text-slate-900 whitespace-nowrap">
                  AI Opportunity Hub
                </h1>
                <span className="text-[9px] font-mono font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-200/50 uppercase tracking-widest">
                  V1 ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-sans">
                Enterprise alignment backlog & RIF prioritization scorecard
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center flex-wrap gap-2.5">
            <button
              onClick={handleResetToDefault}
              title="Reset database catalog back to original 25 quick wins"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg hover:border-slate-300 bg-white text-slate-600 hover:text-indigo-600 transition-all cursor-pointer font-semibold shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Library</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-md shadow-indigo-600/10 hover:shadow-lg transition-all cursor-pointer font-mono"
            >
              <Plus className="w-4 h-4" />
              <span>Ingest Opportunity</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Layout Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Sprint 2 Strategic Decisioning Widgets */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-bold font-mono text-slate-400 tracking-widest uppercase">
              Opportunity Dashboard Metrics
            </h2>
            <span className="text-[10px] text-slate-400 font-mono">
              Click a card to filter registry cards immediately
            </span>
          </div>
          
          <MetricCards 
            useCases={useCases} 
            onSelectStatus={setSelectedStatus}
            selectedStatus={selectedStatus}
          />
        </section>

        {/* Strategic Matrix Map Widget */}
        <section className="space-y-4">
          <h2 className="text-[11px] font-bold font-mono text-slate-400 tracking-widest uppercase">
            Interactive Priority Landscape
          </h2>
          <VisualChart 
            useCases={useCases} 
            onSelectUseCase={setActiveUseCase}
          />
        </section>

        {/* Discovery & Registry Lists Grid (Search / Department / List) */}
        <section className="space-y-4 pt-6 border-t border-slate-200">
          
          {/* Main Toolbar Controls */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
            
            {/* Search Input field */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by use case name, description, tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none transition-all placeholder:text-slate-400 shadow-inner"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Layout Toggle and Active Status Tracker */}
            <div className="flex items-center justify-between gap-4 md:justify-end">
              
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-semibold">Layout:</span>
                <div className="bg-slate-100 p-0.5 rounded-lg border border-slate-200 flex items-center">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-md transition-all ${
                      viewMode === 'grid' 
                        ? 'bg-white text-indigo-600 border border-slate-200 shadow-xs' 
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                    title="Grid layout view"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-md transition-all ${
                      viewMode === 'list' 
                        ? 'bg-white text-indigo-600 border border-slate-200 shadow-xs' 
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                    title="Dense list layout view"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Department filter row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider whitespace-nowrap font-semibold">Departments:</span>
            <button
              onClick={() => setSelectedDept(null)}
              className={`px-3 py-1 text-xs rounded-full border transition-all whitespace-nowrap cursor-pointer font-medium ${
                selectedDept === null
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              All Roles
            </button>
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1 text-xs rounded-full border transition-all whitespace-nowrap cursor-pointer font-medium ${
                  selectedDept === dept
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          {/* Active Filtering Information Bar */}
          {(selectedStatus || selectedDept || searchQuery) && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-xs text-indigo-950 font-medium">
              <div className="flex items-center gap-2 flex-wrap">
                <span>Active Filters:</span>
                {selectedStatus && (
                  <span className="bg-indigo-100 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded font-mono text-[9px] uppercase font-semibold">
                    Status: {selectedStatus}
                  </span>
                )}
                {selectedDept && (
                  <span className="bg-indigo-100 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded font-mono text-[9px] uppercase font-semibold">
                    Dept: {selectedDept}
                  </span>
                )}
                {searchQuery && (
                  <span className="bg-indigo-100 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded font-mono text-[9px] italic font-semibold">
                    Search: "{searchQuery}"
                  </span>
                )}
                <span className="text-slate-500 font-mono text-[11px]">({filteredUseCases.length} matches found)</span>
              </div>

              <button
                onClick={() => {
                  setSelectedStatus(null);
                  setSelectedDept(null);
                  setSearchQuery('');
                }}
                className="text-[10px] font-mono underline text-indigo-600 hover:text-indigo-805 font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* --- Grid Layout View --- */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredUseCases.map((uc) => (
                <UseCaseCard
                  key={uc.id}
                  useCase={uc}
                  onSelect={setActiveUseCase}
                />
              ))}

              {filteredUseCases.length === 0 && (
                <div className="col-span-full py-16 text-center bg-white border border-slate-200 border-dashed rounded-xl shadow-xs">
                  <Lightbulb className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">No opportunities found</p>
                  <p className="text-xs text-slate-400 mt-1">Adjust search parameters or ingest a new AI use case idea.</p>
                </div>
              )}
            </div>
          )}

          {/* --- Dense List Layout View --- */}
          {viewMode === 'list' && (
            <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold text-[10px] tracking-wider uppercase">
                      <th className="py-3 px-4">Opportunity</th>
                      <th className="py-3 px-4">Role / Dept</th>
                      <th className="py-3 px-4 text-center">Reach</th>
                      <th className="py-3 px-4 text-center">Impact</th>
                      <th className="py-3 px-4 text-center">Feasibility</th>
                      <th className="py-3 px-4 text-center bg-slate-100/30">Priority</th>
                      <th className="py-3 px-4">Recommendation</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUseCases.map((uc) => (
                      <tr 
                        key={uc.id} 
                        onClick={() => setActiveUseCase(uc)}
                        className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800">{uc.title}</div>
                          <div className="text-slate-500 text-[11px] truncate max-w-sm mt-0.5">{uc.description}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-400 text-[11px]">{uc.department}</td>
                        <td className="py-3.5 px-4 text-center font-mono font-medium text-slate-600">{uc.reach}/5</td>
                        <td className="py-3.5 px-4 text-center font-mono font-medium text-slate-600">{uc.impact}/5</td>
                        <td className="py-3.5 px-4 text-center font-mono font-medium text-slate-600">{uc.feasibility}/5</td>
                        <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900 bg-slate-50/50">{uc.priorityScore}%</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded border tracking-wide uppercase ${
                            uc.recommendation === 'PURSUE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            uc.recommendation === 'PILOT' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            uc.recommendation === 'REFINE' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {uc.recommendation}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveUseCase(uc);
                            }}
                            className="text-xs text-indigo-600 hover:text-indigo-805 underline font-semibold font-mono"
                          >
                            Prioritize
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredUseCases.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          <Lightbulb className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="font-semibold text-slate-500">No matching use cases found</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </section>
      </main>

      {/* --- Slider evaluation drawer modal --- */}
      <EvaluationModal
        useCase={activeUseCase}
        isOpen={activeUseCase !== null}
        onClose={() => setActiveUseCase(null)}
        onUpdate={handleUpdateUseCase}
        onDelete={handleDeleteUseCase}
      />

      {/* --- New Opportunity creator modal --- */}
      <AddUseCaseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddUseCase}
      />

    </div>
  );
}
