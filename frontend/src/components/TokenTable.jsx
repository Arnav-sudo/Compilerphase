export default function TokenTable({ tokens }) {
  if (!tokens || tokens.length === 0) return null;

  const typeColors = {
    KEYWORD:    'bg-purple-500/20 text-purple-300 border-purple-500/40',
    IDENTIFIER: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    NUMBER:     'bg-amber-500/20 text-amber-300 border-amber-500/40',
    OPERATOR:   'bg-rose-500/20 text-rose-300 border-rose-500/40',
    ASSIGN:     'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    LPAREN:     'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    RPAREN:     'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    STRING:     'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
    PUNCTUATION:'bg-teal-500/20 text-teal-300 border-teal-500/40',
    PREPROCESSOR:'bg-pink-500/20 text-pink-300 border-pink-500/40',
    UNKNOWN:    'bg-slate-500/20 text-slate-400 border-slate-500/40',
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-surface-900 border-b border-white/10">
            <th className="px-4 py-3 text-left text-slate-400 font-semibold w-12">#</th>
            <th className="px-4 py-3 text-left text-slate-400 font-semibold">Token Type</th>
            <th className="px-4 py-3 text-left text-slate-400 font-semibold">Value</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((tok, i) => (
            <tr
              key={i}
              className="border-b border-white/5 hover:bg-white/5 transition-colors duration-100 animate-fade-in"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <td className="px-4 py-3 text-slate-500 font-mono">{i + 1}</td>
              <td className="px-4 py-3">
                <span className={`badge border ${typeColors[tok.type] || typeColors.UNKNOWN}`}>
                  {tok.type}
                </span>
              </td>
              <td className="px-4 py-3 font-mono text-slate-200 font-semibold">
                {tok.value === ' ' ? <span className="text-slate-600">SPACE</span> : tok.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
