export default function SymbolTable({ symbols, errors = [], warnings = [] }) {
  if (!symbols || symbols.length === 0) return null;

  const roleColors = {
    lvalue:  'bg-violet-500/20 text-violet-300 border-violet-500/40',
    rvalue:  'bg-blue-500/20 text-blue-300 border-blue-500/40',
    literal: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  };
  const typeColors = {
    identifier: 'text-emerald-400',
    int:        'text-amber-400',
    float:      'text-orange-400',
  };

  return (
    <div className="space-y-4">
      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-2 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm">
              <span className="text-lg leading-none">⚠</span>
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}
      {errors.length > 0 && (
        <div className="space-y-2">
          {errors.map((e, i) => (
            <div key={i} className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              <span className="text-lg leading-none">✖</span>
              <span>{e}</span>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-900 border-b border-white/10">
              <th className="px-4 py-3 text-left text-slate-400 font-semibold">Name</th>
              <th className="px-4 py-3 text-left text-slate-400 font-semibold">Type</th>
              <th className="px-4 py-3 text-left text-slate-400 font-semibold">Role</th>
              <th className="px-4 py-3 text-left text-slate-400 font-semibold">Declared</th>
              <th className="px-4 py-3 text-left text-slate-400 font-semibold">Scope</th>
            </tr>
          </thead>
          <tbody>
            {symbols.map((sym, i) => (
              <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 font-mono font-bold text-slate-100">{sym.name}</td>
                <td className={`px-4 py-3 font-mono font-semibold ${typeColors[sym.type] || 'text-slate-300'}`}>{sym.type}</td>
                <td className="px-4 py-3">
                  <span className={`badge border ${roleColors[sym.role] || 'bg-slate-500/20 text-slate-400 border-slate-500/40'}`}>
                    {sym.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {sym.declared
                    ? <span className="text-emerald-400 font-semibold">✔ Yes</span>
                    : <span className="text-rose-400 font-semibold">✖ No</span>}
                </td>
                <td className="px-4 py-3 text-slate-400 font-mono">{sym.scope}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
