/**
 * PHASE 5: CODE OPTIMIZATION
 * Applies classical optimizations to the 3AC produced by Phase 4:
 *
 *   1. Constant Folding      — evaluate compile-time constants (e.g. 3 + 4 → 7)
 *   2. Copy Propagation      — substitute copies (e.g. t2 = t1 → replace t2 uses)
 *   3. Dead Code Elimination — remove instructions whose result is never used
 */

const intermediate = require('./intermediate');

const isNumber = (v) => v !== undefined && v !== '' && !isNaN(Number(v));

function applyOp(op, a, b) {
  const A = Number(a), B = Number(b);
  switch (op) {
    case '+': return A + B;
    case '-': return A - B;
    case '*': return A * B;
    case '/': return B !== 0 ? A / B : null;
    default:  return null;
  }
}

function optimizer(expression) {
  const { table: instructions } = intermediate(expression);
  if (!instructions || instructions.length === 0) {
    return { phase: 'optimization', table: [], code: 'Nothing to optimize.' };
  }

  // Deep copy to avoid mutating intermediate results
  let instrs = instructions.map((i) => ({ ...i }));
  const optimizations = [];

  // ── Pass 1: Constant Folding ───────────────────────────────────────────────
  instrs = instrs.map((ins) => {
    if (ins.op !== '=' && isNumber(ins.arg1) && isNumber(ins.arg2)) {
      const val = applyOp(ins.op, ins.arg1, ins.arg2);
      if (val !== null) {
        optimizations.push(`Constant Folding: ${ins.arg1} ${ins.op} ${ins.arg2} → ${val}`);
        return { result: ins.result, arg1: String(val), op: '=', arg2: '' };
      }
    }
    return ins;
  });

  // ── Pass 2: Copy Propagation ───────────────────────────────────────────────
  const copyMap = {};
  instrs = instrs.map((ins) => {
    // Resolve arg1 and arg2 through known copies
    const a1 = copyMap[ins.arg1] ?? ins.arg1;
    const a2 = copyMap[ins.arg2] ?? ins.arg2;

    const resolved = { ...ins, arg1: a1, arg2: a2 };

    // If this is a simple copy (x = y), record the mapping
    if (ins.op === '=' && ins.arg2 === '') {
      copyMap[ins.result] = a1;
      if (a1 !== ins.arg1) {
        optimizations.push(`Copy Propagation: ${ins.result} → ${a1}`);
      }
    }
    return resolved;
  });

  // ── Pass 3: Dead Code Elimination ─────────────────────────────────────────
  const usedSet = new Set();
  // Collect all args referenced anywhere
  instrs.forEach((ins) => {
    if (ins.arg1) usedSet.add(ins.arg1);
    if (ins.arg2) usedSet.add(ins.arg2);
  });
  // The final result (assignment to named variable) is always used
  const lastAssign = [...instrs].reverse().find((i) => i.op === '=');
  if (lastAssign) usedSet.add(lastAssign.result);

  const beforeCount = instrs.length;
  instrs = instrs.filter((ins) => {
    const keep = usedSet.has(ins.result) || ins.op === '=';
    if (!keep) optimizations.push(`Dead Code Eliminated: ${ins.result} = ${ins.arg1} (unused)`);
    return keep;
  });
  if (instrs.length < beforeCount) {
    /* already logged per-instruction */ }

  const codeLines = instrs.map((ins) =>
    ins.op === '=' && ins.arg2 === ''
      ? `${ins.result} = ${ins.arg1}`
      : `${ins.result} = ${ins.arg1} ${ins.op} ${ins.arg2}`
  );

  return {
    phase: 'optimization',
    table: instrs,
    optimizations,
    code:
      (optimizations.length ? `// Optimizations applied:\n// ${optimizations.join('\n// ')}\n\n` : '// No optimizations possible.\n\n') +
      codeLines.join('\n'),
  };
}

module.exports = optimizer;
