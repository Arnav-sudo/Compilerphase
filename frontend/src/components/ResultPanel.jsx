import { useState } from 'react';
import { PHASE_MAP } from '../constants/phases';
import TokenTable from './TokenTable';
import ParseTreeViewer from './ParseTreeViewer';
import SymbolTable from './SymbolTable';
import InstructionTable from './InstructionTable';
import { Code2, Table2, AlertTriangle, Zap, Copy, Check } from 'lucide-react';

function TabBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-150
        ${active
          ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/40'
          : 'text-slate-400 hover:text-slate-200 hover:bg-white/10'}`}
    >
      {children}
    </button>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="btn-ghost p-1.5" title="Copy code">
      {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
    </button>
  );
}

export default function ResultPanel({ result }) {
  const [tab, setTab] = useState('table');
  if (!result) return null;

  const phase = PHASE_MAP[result.phase];
  const hasTable = result.table && result.table.length > 0;
  const hasGraph = result.graph !== null && result.graph !== undefined;
  const hasCode  = result.code && result.code.trim().length > 0;
  const hasOpts  = result.optimizations && result.optimizations.length > 0;

  // Determine which tabs to show
  const tabs = [];
  if (hasTable || (result.errors?.length > 0 || result.warnings?.length > 0)) tabs.push('table');
  if (hasGraph) tabs.push('graph');
  if (hasCode)  tabs.push('code');
  if (hasOpts)  tabs.push('optimizations');
  if (tabs.length === 0) tabs.push('table');

  // Auto-select first available tab
  const activeTab = tabs.includes(tab) ? tab : tabs[0];

  return (
    <div className="card animate-slide-up space-y-5">
      {/* Phase header */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${phase?.color} flex items-center justify-center text-xl shadow-lg`}>
          {phase?.icon}
        </div>
        <div>
          <h3 className="font-bold text-slate-100">{phase?.label || result.phase}</h3>
          <p className="text-xs text-slate-500">{phase?.description}</p>
        </div>
        <div className="ml-auto">
          <span className="phase-badge">{result.phase}</span>
        </div>
      </div>

      {/* Tab selector */}
      {tabs.length > 1 && (
        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-900 w-fit">
          {tabs.includes('table') && (
            <TabBtn active={activeTab === 'table'} onClick={() => setTab('table')}>
              <span className="flex items-center gap-1.5"><Table2 size={13} /> Table</span>
            </TabBtn>
          )}
          {tabs.includes('graph') && (
            <TabBtn active={activeTab === 'graph'} onClick={() => setTab('graph')}>
              <span className="flex items-center gap-1.5">🌳 Tree</span>
            </TabBtn>
          )}
          {tabs.includes('code') && (
            <TabBtn active={activeTab === 'code'} onClick={() => setTab('code')}>
              <span className="flex items-center gap-1.5"><Code2 size={13} /> Code</span>
            </TabBtn>
          )}
          {tabs.includes('optimizations') && (
            <TabBtn active={activeTab === 'optimizations'} onClick={() => setTab('optimizations')}>
              <span className="flex items-center gap-1.5"><Zap size={13} /> Applied</span>
            </TabBtn>
          )}
        </div>
      )}

      {/* Content */}
      <div>
        {activeTab === 'table' && result.phase === 'lexical' && (
          <TokenTable tokens={result.table} />
        )}
        {activeTab === 'table' && result.phase === 'semantic' && (
          <SymbolTable
            symbols={result.table}
            errors={result.errors}
            warnings={result.warnings}
          />
        )}
        {activeTab === 'table' && (result.phase === 'intermediate' || result.phase === 'optimization') && (
          <InstructionTable instructions={result.table} phase={result.phase} />
        )}
        {activeTab === 'table' && result.phase === 'target' && (
          <InstructionTable instructions={result.table} phase="target" />
        )}
        {activeTab === 'table' && result.phase === 'syntax' && (
          <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
            ✔ Parse tree generated successfully. Switch to the <strong>Tree</strong> tab to visualize it.
          </div>
        )}

        {activeTab === 'graph' && hasGraph && (
          <ParseTreeViewer graph={result.graph} />
        )}

        {activeTab === 'code' && hasCode && (
          <div className="relative">
            <div className="absolute top-3 right-3 z-10">
              <CopyButton text={result.code} />
            </div>
            <pre className="code-block">{result.code}</pre>
          </div>
        )}

        {activeTab === 'optimizations' && hasOpts && (
          <div className="space-y-2">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
              {result.optimizations.length} optimization(s) applied
            </p>
            {result.optimizations.map((opt, i) => (
              <div key={i} className="flex items-start gap-2 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm font-mono">
                <Zap size={14} className="text-amber-400 mt-0.5 flex-shrink-0" />
                {opt}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Warnings banner (always visible if present and not on table tab for semantic) */}
      {result.phase !== 'semantic' && result.warnings?.length > 0 && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm">
          <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
          <span>{result.warnings.join(' | ')}</span>
        </div>
      )}
    </div>
  );
}
