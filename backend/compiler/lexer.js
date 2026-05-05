/**
 * PHASE 1: LEXICAL ANALYSIS
 * Converts raw source expression into a stream of tokens.
 * Each token has a TYPE and VALUE.
 */

const TOKEN_TYPES = {
  KEYWORD:    'KEYWORD',
  IDENTIFIER: 'IDENTIFIER',
  NUMBER:     'NUMBER',
  OPERATOR:   'OPERATOR',
  ASSIGN:     'ASSIGN',
  LPAREN:     'LPAREN',
  RPAREN:     'RPAREN',
  STRING:     'STRING',
  PUNCTUATION:'PUNCTUATION',
  PREPROCESSOR:'PREPROCESSOR',
  UNKNOWN:    'UNKNOWN',
};

const KEYWORDS = new Set(['if', 'else', 'while', 'for', 'int', 'float', 'char', 'return', 'void']);
const OPERATORS = new Set(['+', '-', '*', '/', '%', '<', '>', '!', '&', '|']);
const PUNCTUATION = new Set(['{', '}', '[', ']', ',', ';']);

function lexer(expression) {
  const tokens = [];
  let i = 0;
  const src = expression.trim();

  while (i < src.length) {
    const ch = src[i];

    // Skip whitespace
    if (/\s/.test(ch)) { i++; continue; }

    // Preprocessor directive
    if (ch === '#') {
      let directive = '';
      while (i < src.length && src[i] !== '\n') {
        directive += src[i++];
      }
      tokens.push({ type: TOKEN_TYPES.PREPROCESSOR, value: directive.trim() });
      continue;
    }

    // String literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let str = quote;
      i++;
      while (i < src.length && src[i] !== quote) {
        // Handle basic escapes
        if (src[i] === '\\') {
          str += src[i++];
        }
        if (i < src.length) str += src[i++];
      }
      if (i < src.length) str += src[i++]; // closing quote
      tokens.push({ type: TOKEN_TYPES.STRING, value: str });
      continue;
    }

    // Number literal (integer or float)
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < src.length && /[0-9.]/.test(src[i])) num += src[i++];
      tokens.push({ type: TOKEN_TYPES.NUMBER, value: num });
      continue;
    }

    // Identifier or keyword
    if (/[a-zA-Z_]/.test(ch)) {
      let word = '';
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) word += src[i++];
      if (KEYWORDS.has(word)) {
        tokens.push({ type: TOKEN_TYPES.KEYWORD, value: word });
      } else {
        tokens.push({ type: TOKEN_TYPES.IDENTIFIER, value: word });
      }
      continue;
    }

    // Multi-character operators and assignments
    if (ch === '=' || ch === '!' || ch === '<' || ch === '>') {
      if (src[i + 1] === '=') {
        tokens.push({ type: TOKEN_TYPES.OPERATOR, value: ch + '=' });
        i += 2;
        continue;
      }
      if (ch === '=') {
        tokens.push({ type: TOKEN_TYPES.ASSIGN, value: '=' });
        i++;
        continue;
      }
    }
    
    if (ch === '+' && src[i + 1] === '+') {
      tokens.push({ type: TOKEN_TYPES.OPERATOR, value: '++' });
      i += 2; continue;
    }
    if (ch === '-' && src[i + 1] === '-') {
      tokens.push({ type: TOKEN_TYPES.OPERATOR, value: '--' });
      i += 2; continue;
    }
    if (ch === '&' && src[i + 1] === '&') {
      tokens.push({ type: TOKEN_TYPES.OPERATOR, value: '&&' });
      i += 2; continue;
    }
    if (ch === '|' && src[i + 1] === '|') {
      tokens.push({ type: TOKEN_TYPES.OPERATOR, value: '||' });
      i += 2; continue;
    }

    // Parentheses (kept separate for parser compatibility)
    if (ch === '(') { tokens.push({ type: TOKEN_TYPES.LPAREN, value: '(' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: TOKEN_TYPES.RPAREN, value: ')' }); i++; continue; }

    // Other Punctuation
    if (PUNCTUATION.has(ch)) {
      tokens.push({ type: TOKEN_TYPES.PUNCTUATION, value: ch });
      i++; continue;
    }

    // Single character operators
    if (OPERATORS.has(ch)) {
      tokens.push({ type: TOKEN_TYPES.OPERATOR, value: ch });
      i++;
      continue;
    }

    // Unknown character
    tokens.push({ type: TOKEN_TYPES.UNKNOWN, value: ch });
    i++;
  }

  return { phase: 'lexical', table: tokens };
}

module.exports = lexer;
