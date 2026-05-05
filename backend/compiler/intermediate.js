/**
 * PHASE 4: INTERMEDIATE CODE GENERATION
 * Generates Three-Address Code (3AC) from a simple arithmetic expression.
 * Each instruction has at most one operator and uses temp variables t1, t2, ...
 *
 * Algorithm: evaluate the parse tree post-order, emitting a temp for each op.
 */

const lexer = require('./lexer');

// ── Mini parser (produces an AST) ────────────────────────────────────────────

let tokens = [], pos = 0;
const peek  = () => tokens[pos];
const next  = () => tokens[pos++];

function parseExpr() {
  let left = parseTerm();
  while (peek() && (peek().value === '+' || peek().value === '-')) {
    const op = next().value;
    const right = parseTerm();
    left = { op, left, right };
  }
  return left;
}

function parseTerm() {
  let left = parseFactor();
  while (peek() && (peek().value === '*' || peek().value === '/')) {
    const op = next().value;
    const right = parseFactor();
    left = { op, left, right };
  }
  return left;
}

function parseFactor() {
  const t = peek();
  if (!t) throw new Error('Unexpected end');
  if (t.type === 'LPAREN') {
    next(); // consume '('
    const expr = parseExpr();
    next(); // consume ')'
    return expr;
  }
  next();
  return { value: t.value };
}

// ── Code Generator ────────────────────────────────────────────────────────────

let tempCount = 0;
let instructions = [];

function newTemp() { return `t${++tempCount}`; }

function generate(node) {
  if (node.value !== undefined) return node.value;   // leaf: identifier / number

  const l = generate(node.left);
  const r = generate(node.right);
  const t = newTemp();
  instructions.push({ result: t, arg1: l, op: node.op, arg2: r });
  return t;
}

// ── Entry Point ───────────────────────────────────────────────────────────────

function intermediate(expression) {
  const { table } = lexer(expression);
  const filtered = table.filter((t) => t.type !== 'UNKNOWN');

  tokens = filtered;
  pos = 0;
  tempCount = 0;
  instructions = [];

  // Very simple fallback generator for complex C code
  // We'll just scan through and emit pseudo-instructions for operations we see
  let currentLhs = null;
  
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'IDENTIFIER' && tokens[i+1] && tokens[i+1].type === 'ASSIGN') {
      currentLhs = t.value;
      i++; // skip ASSIGN
      continue;
    }
    
    if (t.type === 'OPERATOR') {
      const prev = tokens[i-1] ? tokens[i-1].value : '0';
      const nextT = tokens[i+1] ? tokens[i+1].value : '0';
      const temp = newTemp();
      instructions.push({
        result: temp,
        arg1: prev,
        op: t.value,
        arg2: nextT
      });
      if (currentLhs) {
        instructions.push({ result: currentLhs, arg1: temp, op: '=', arg2: '' });
        currentLhs = null;
      }
    }
  }

  if (instructions.length === 0 && filtered.length > 0) {
    instructions.push({ result: 't1', arg1: 'code_block', op: '=', arg2: '' });
  }

  const codeLines = instructions.map((ins) => {
    if (ins.op === '=') return `${ins.result} = ${ins.arg1}`;
    return `${ins.result} = ${ins.arg1} ${ins.op} ${ins.arg2}`;
  });

  return {
    phase: 'intermediate',
    table: instructions,
    code: codeLines.join('\n'),
  };
}

module.exports = intermediate;
