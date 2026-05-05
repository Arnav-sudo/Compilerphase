export default function InstructionTable({ instructions, phase }) {
  if (!instructions || instructions.length === 0) return null;

  const isTarget = phase === 'target';

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-sm font-mono">
        <thead>
          <tr className="bg-surface-900 border-b border-white/10">
            <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold w-12">#</th>
            {isTarget ? (
              <>
                <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold">Operation</th>
                <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold">Operand 1</th>
                <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold">Operand 2</th>
                <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold">Result</th>
              </>
            ) : (
              <>
                <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold">Result</th>
                <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold">Arg 1</th>
                <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold">Op</th>
                <th className="px-4 py-3 text-left text-slate-400 font-sans font-semibold">Arg 2</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {instructions.map((ins, i) => (
            <tr
              key={i}
              className="border-b border-white/5 hover:bg-white/5 transition-colors animate-fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <td className="px-4 py-3 text-slate-500">{i + 1}</td>
              {isTarget ? (
                <>
                  <td className="px-4 py-3 text-rose-400 font-bold">{ins.operation}</td>
                  <td className="px-4 py-3 text-blue-300">{ins.operand1 || '—'}</td>
                  <td className="px-4 py-3 text-blue-300">{ins.operand2 || '—'}</td>
                  <td className="px-4 py-3 text-emerald-300 font-bold">{ins.result}</td>
                </>
              ) : (
                <>
                  <td className="px-4 py-3 text-emerald-300 font-bold">{ins.result}</td>
                  <td className="px-4 py-3 text-blue-300">{ins.arg1}</td>
                  <td className="px-4 py-3 text-rose-400 font-bold text-center">{ins.op !== '=' || ins.arg2 ? ins.op : '='}</td>
                  <td className="px-4 py-3 text-blue-300">{ins.arg2 || '—'}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
