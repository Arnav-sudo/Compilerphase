/**
 * PHASE 3: SEMANTIC ANALYSIS
 * Builds a Symbol Table and performs basic type checking.
 * Rules:
 *   - Numbers → type: 'int' (if integer) or 'float'
 *   - Identifiers on RHS without prior declaration → type: 'undeclared' (warning)
 *   - Assignment target → type inferred from RHS
 */

const lexer = require('./lexer');

function inferType(value) {
  if (/^\d+$/.test(value)) return 'int';
  if (/^\d+\.\d+$/.test(value)) return 'float';
  return 'identifier';
}

function semantic(expression) {
  const { table: tokens } = lexer(expression);

  const symbolTable = [];
  const errors = [];
  const warnings = [];
  const seen = new Set();

  // Find assignment target
  const assignIdx = tokens.findIndex((t) => t.type === 'ASSIGN');
  let assignTarget = null;
  if (assignIdx > 0) {
    assignTarget = tokens[assignIdx - 1].value;
  }

  // Collect all identifiers and numbers
  tokens.forEach((token, idx) => {
    if (token.type === 'IDENTIFIER') {
      const isLHS = idx === assignIdx - 1;
      const type = isLHS ? 'identifier (assigned)' : 'identifier (used)';

      if (!seen.has(token.value)) {
        seen.add(token.value);
        symbolTable.push({
          name: token.value,
          type: 'identifier',
          role: isLHS ? 'lvalue' : 'rvalue',
          declared: isLHS,
          scope: 'global',
        });
      }

      if (!isLHS && token.value !== assignTarget) {
        // RHS identifier — warn if not declared elsewhere
        const alreadyDeclared = symbolTable.find(
          (s) => s.name === token.value && s.declared
        );
        if (!alreadyDeclared) {
          warnings.push(`Variable '${token.value}' used without prior declaration.`);
        }
      }
    }

    if (token.type === 'NUMBER') {
      const typeName = inferType(token.value);
      if (!seen.has(`__num_${token.value}`)) {
        seen.add(`__num_${token.value}`);
        symbolTable.push({
          name: token.value,
          type: typeName,
          role: 'literal',
          declared: true,
          scope: 'N/A',
        });
      }
    }
  });

  // Type mismatch check: mixing int literals and float literals
  const types = symbolTable.filter((s) => s.role === 'literal').map((s) => s.type);
  const hasInt = types.includes('int');
  const hasFloat = types.includes('float');
  if (hasInt && hasFloat) {
    warnings.push('Implicit type promotion: int and float operands mixed. Result will be float.');
  }

  return {
    phase: 'semantic',
    table: symbolTable,
    errors,
    warnings,
    code: warnings.length === 0 && errors.length === 0
      ? '✔ Semantic analysis passed — no type errors detected.'
      : warnings.map((w) => `⚠ ${w}`).join('\n') + errors.map((e) => `✖ ${e}`).join('\n'),
  };
}

module.exports = semantic;
