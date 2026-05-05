/**
 * PHASE 2: SYNTAX ANALYSIS (PARSER)
 * Builds a Parse Tree from token stream using recursive descent.
 *
 * Grammar (simplified):
 *   stmt        → IDENTIFIER ASSIGN expr
 *   expr        → term (('+' | '-') term)*
 *   term        → factor (('*' | '/') factor)*
 *   factor      → NUMBER | IDENTIFIER | '(' expr ')'
 */

const lexer = require('./lexer');

let tokens = [];
let pos = 0;

function peek() { return tokens[pos]; }
function consume(expectedValue) {
  const t = tokens[pos++];
  if (expectedValue && t && t.value !== expectedValue) {
    throw new Error(`Expected '${expectedValue}' but got '${t.value}'`);
  }
  return t;
}

// ── Flexible Parser for C-like code ──────────────────────────────────────────

function parseStatementList() {
  const statements = [];
  while (pos < tokens.length && peek().value !== '}') {
    const stmt = parseStatement();
    if (stmt) statements.push(stmt);
  }
  return statements;
}

function parseStatement() {
  const t = peek();
  if (!t) return null;

  if (t.value === '{') {
    consume(); // consume '{'
    const blockStmts = parseStatementList();
    if (peek() && peek().value === '}') consume();
    return { type: 'GroupExpression', label: 'Block { }', children: blockStmts };
  }

  // Preprocessor
  if (t.type === 'PREPROCESSOR') {
    return { type: 'Identifier', label: consume().value, children: [] };
  }

  // Collect tokens until next statement boundary
  const stmtTokens = [];
  while (pos < tokens.length) {
    const nextT = peek();
    if (nextT.value === ';' || nextT.value === '{' || nextT.value === '}') break;
    stmtTokens.push(consume());
  }
  if (peek() && peek().value === ';') consume(); // consume ';'

  if (stmtTokens.length === 0) return null;

  // Try to find assignment for a slightly better tree
  const assignIdx = stmtTokens.findIndex(tok => tok.type === 'ASSIGN');
  if (assignIdx > 0) {
    const lhs = stmtTokens.slice(0, assignIdx).map(x => x.value).join(' ');
    const rhs = stmtTokens.slice(assignIdx + 1).map(x => x.value).join(' ');
    return {
      type: 'AssignmentStatement',
      label: '=',
      children: [
        { type: 'Identifier', label: lhs, children: [] },
        { type: 'BinaryExpression', label: rhs || 'empty', children: [] }
      ]
    };
  }

  // Generic statement node
  const labelStr = stmtTokens.map(x => x.value).join(' ');
  const shortLabel = labelStr.length > 20 ? labelStr.substring(0, 17) + '...' : labelStr;
  
  return {
    type: 'BinaryExpression',
    label: shortLabel,
    children: stmtTokens.length <= 3 
      ? stmtTokens.map(tok => ({ type: 'Identifier', label: tok.value, children: [] }))
      : [] // avoid too many child nodes for long statements
  };
}

// ── Entry Point ───────────────────────────────────────────────────────────────

function parser(expression) {
  const lexResult = lexer(expression);
  tokens = lexResult.table.filter(t => t.type !== 'UNKNOWN');
  pos = 0;

  const stmts = parseStatementList();
  const tree = stmts.length === 1 ? stmts[0] : { type: 'GroupExpression', label: 'Program', children: stmts };

  // Assign unique IDs for React Flow nodes
  let idCounter = 0;
  function assignIds(node) {
    node.id = `node-${idCounter++}`;
    if (node.children) node.children.forEach(assignIds);
    return node;
  }
  assignIds(tree);

  return { phase: 'syntax', graph: tree };
}

module.exports = parser;
