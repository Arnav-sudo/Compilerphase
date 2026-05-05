import { useEffect, useState } from 'react';
import { fetchHistory } from '../api/client';
import { PHASE_MAP } from '../constants/phases';
import { History, RefreshCw, ChevronRight } from 'lucide-react';

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60)  return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function HistoryPanel({ onSelect, refreshTrigger }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchHistory();
      setHistory(data);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [refreshTrigger]);

  return (
    <div className="card h-full flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History size={16} className="text-brand-400" />
          <h2 className="text-sm font-semibold text-slate-200">Recent History</h2>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="btn-ghost p-1.5"
          title="Refresh"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        {history.length === 0 && !loading && (
          <div className="text-center py-8 text-slate-600">
            <History size={24} className="mx-auto mb-2 opacity-50" />
            <p className="text-xs">No history yet.</p>
            <p className="text-xs">Run an analysis to see it here.</p>
          </div>
        )}

        {history.map((item) => {
          const phase = PHASE_MAP[item.phase];
          return (
            <button
              key={item._id}
              onClick={() => onSelect(item._id, item.expression, item.phase)}
              className="w-full text-left group flex items-start gap-3 px-3 py-2.5 rounded-xl
                         hover:bg-white/10 border border-transparent hover:border-white/10
                         transition-all duration-150"
            >
              <span className="text-lg flex-shrink-0 mt-0.5">{phase?.icon || '❓'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-mono text-slate-200 truncate font-medium">
                  {item.expression}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs font-semibold ${phase?.accent || 'text-slate-400'}`}>
                    {phase?.short || item.phase}
                  </span>
                  <span className="text-slate-600 text-xs">·</span>
                  <span className="text-slate-600 text-xs">{timeAgo(item.timestamp)}</span>
                </div>
              </div>
              <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-300 flex-shrink-0 mt-1 transition-colors" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
