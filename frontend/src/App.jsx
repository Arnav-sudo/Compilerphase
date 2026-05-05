import { useState, useCallback } from 'react';
import { analyzeExpression, fetchHistoryItem } from './api/client';
import { PHASES, SAMPLE_EXPRESSIONS } from './constants/phases';
import HistoryPanel from './components/HistoryPanel';
import ResultPanel from './components/ResultPanel';
import { Cpu, Sparkles, ChevronDown, Loader2, AlertCircle, Shuffle } from 'lucide-react';

// ── Phase Selector ────────────────────────────────────────────────────────────
function PhaseCard({ phase, selected, onClick }) {
  return (
    <button
      onClick={() => onClick(phase.id)}
      className={`group flex items-center gap-3 w-full px-4 py-3 rounded-xl border transition-all duration-200 text-left
        ${selected
          ? `${phase.bg} ${phase.border} border`
          : 'border-transparent hover:bg-white/5 hover:border-white/10 border'}`}
    >
      <span className="text-xl">{phase.icon}</span>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${selected ? phase.accent : 'text-slate-300 group-hover:text-slate-100'}`}>
          {phase.label}
        </p>
        <p className="text-xs text-slate-600 truncate">{phase.description}</p>
      </div>
      {selected && (
        <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${phase.color} flex-shrink-0`} />
      )}
    </button>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [expression, setExpression]     = useState('a = b + c * d');
  const [selectedPhase, setSelectedPhase] = useState('lexical');
  const [result, setResult]             = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [refreshKey, setRefreshKey]     = useState(0);
  const [sidebarOpen, setSidebarOpen]   = useState(true);

  const randomSample = () => {
    const s = SAMPLE_EXPRESSIONS[Math.floor(Math.random() * SAMPLE_EXPRESSIONS.length)];
    setExpression(s);
  };

  const handleAnalyze = useCallback(async () => {
    if (!expression.trim()) { setError('Please enter an expression.'); return; }
    setError('');
    setLoading(true);
    try {
      const data = await analyzeExpression(expression.trim(), selectedPhase);
      setResult(data);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      setError(e.response?.data?.error || 'Server error — is the backend running?');
    }
    setLoading(false);
  }, [expression, selectedPhase]);

  const handleHistorySelect = useCallback(async (id, expr, phase) => {
    setExpression(expr);
    setSelectedPhase(phase);
    setError('');
    setLoading(true);
    try {
      const data = await fetchHistoryItem(id);
      setResult(data);
    } catch (e) {
      setError('Could not load history item.');
    }
    setLoading(false);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Navbar ── */}
      <header className="glass border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-900/50">
              <Cpu size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-none">Compiler Phase Visualizer</h1>
              <p className="text-xs text-slate-500 leading-none mt-0.5">Educational compiler simulation</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://en.wikipedia.org/wiki/Compiler"
              target="_blank"
              rel="noreferrer"
              className="btn-ghost hidden sm:flex"
            >
              <Sparkles size={14} />
              Learn More
            </a>
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-4 sm:px-6 py-8">
        <div className="flex gap-6">

          {/* ── Left Sidebar: Phase + History ── */}
          <aside className="w-72 flex-shrink-0 hidden lg:flex flex-col gap-6">
            {/* Phase Selector */}
            <div className="card">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Select Phase</p>
              <div className="space-y-1">
                {PHASES.map((phase) => (
                  <PhaseCard
                    key={phase.id}
                    phase={phase}
                    selected={selectedPhase === phase.id}
                    onClick={setSelectedPhase}
                  />
                ))}
              </div>
            </div>

            {/* History */}
            <div className="flex-1">
              <HistoryPanel onSelect={handleHistorySelect} refreshTrigger={refreshKey} />
            </div>
          </aside>

          {/* ── Main Content ── */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* Input Card */}
            <div className="card space-y-5">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                  Expression Input
                </p>
                <div className="relative">
                  <textarea
                    value={expression}
                    onChange={(e) => setExpression(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.ctrlKey) handleAnalyze();
                    }}
                    placeholder="e.g.  a = b + c * d\nor paste C code here..."
                    className="input-field pr-12 min-h-[250px] resize-y"
                    spellCheck={false}
                  />
                  <button
                    onClick={randomSample}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-brand-400 transition-colors"
                    title="Random sample"
                  >
                    <Shuffle size={16} />
                  </button>
                </div>
                <p className="text-xs text-slate-600 mt-2">
                  Try: <span className="font-mono text-slate-500">{SAMPLE_EXPRESSIONS.slice(0, 3).join('  ·  ')}</span>
                </p>
              </div>

              {/* Mobile phase select */}
              <div className="lg:hidden">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Phase</label>
                <div className="relative">
                  <select
                    value={selectedPhase}
                    onChange={(e) => setSelectedPhase(e.target.value)}
                    className="select-field appearance-none pr-10"
                  >
                    {PHASES.map((p) => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                </div>
              </div>

              {/* Analyze button */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? (
                    <><Loader2 size={16} className="animate-spin" /> Analyzing…</>
                  ) : (
                    <><Sparkles size={16} /> Analyze</>
                  )}
                </button>
                {result && (
                  <button onClick={() => setResult(null)} className="btn-ghost">
                    Clear
                  </button>
                )}
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm animate-fade-in">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  {error}
                </div>
              )}
            </div>

            {/* Phase pipeline visual */}
            <div className="card py-4">
              <div className="flex items-center overflow-x-auto gap-1 pb-1">
                {PHASES.map((phase, idx) => (
                  <div key={phase.id} className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => setSelectedPhase(phase.id)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200
                        ${selectedPhase === phase.id
                          ? `bg-gradient-to-r ${phase.color} text-white shadow-lg`
                          : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
                    >
                      <span>{phase.icon}</span>
                      <span className="hidden sm:inline">{phase.short}</span>
                    </button>
                    {idx < PHASES.length - 1 && (
                      <span className="text-slate-700 text-xs">→</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Loading skeleton */}
            {loading && (
              <div className="card space-y-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 bg-white/10 rounded w-40" />
                    <div className="h-3 bg-white/5 rounded w-64" />
                  </div>
                </div>
                <div className="h-8 bg-white/5 rounded-xl w-48" />
                <div className="space-y-2">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-10 bg-white/5 rounded-lg" />
                  ))}
                </div>
              </div>
            )}

            {/* Result */}
            {!loading && result && <ResultPanel result={result} />}

            {/* Empty state */}
            {!loading && !result && (
              <div className="card py-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 mx-auto flex items-center justify-center mb-4 shadow-xl shadow-brand-900/50 animate-glow">
                  <Cpu size={32} className="text-white" />
                </div>
                <h2 className="text-lg font-bold text-slate-200 mb-2">Ready to Compile</h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Enter an arithmetic expression like <code className="font-mono text-brand-400 text-xs bg-brand-900/40 px-1.5 py-0.5 rounded">a = b + c * d</code>, choose a compiler phase, and click <strong>Analyze</strong>.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 justify-center">
                  {SAMPLE_EXPRESSIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => setExpression(s)}
                      className="px-3 py-1.5 rounded-lg glass glass-hover text-xs font-mono text-slate-300"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
