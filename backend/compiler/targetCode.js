/**
 * PHASE 6: TARGET CODE GENERATION
 * Converts optimized 3AC into pseudo x86-like assembly.
 *
 * Register pool: R0, R1, R2, ... (spill to memory if exhausted)
 * Strategy:
 *   - For binary ops: LOAD arg1 → Rx, LOAD arg2 → Ry, OP Rx Ry → Rz, STORE Rz → result
 *   - For copies:     LOAD arg1 → Rx, STORE Rx → result
 */

const optimizer = require('./optimizer');

const REG_POOL = ['R0', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7'];

const opToAsm = {
  '+': 'ADD',
  '-': 'SUB',
  '*': 'MUL',
  '/': 'DIV',
  '%': 'MOD',
  '++': 'INC',
  '--': 'DEC',
  '==': 'CMP_EQ',
  '!=': 'CMP_NE',
  '<': 'CMP_LT',
  '>': 'CMP_GT',
  '<=': 'CMP_LE',
  '>=': 'CMP_GE',
  '&&': 'AND',
  '||': 'OR',
  '!': 'NOT',
  '&': 'BIT_AND',
  '|': 'BIT_OR',
};

function targetCode(expression) {
  const { table: instrs } = optimizer(expression);
  if (!instrs || instrs.length === 0) {
    return { phase: 'target', table: [], code: '; Nothing to generate.' };
  }

  const asmLines = [];
  const regMap = {};   // variable/temp → register
  let regIdx = 0;

  function allocReg(name) {
    if (regMap[name]) return regMap[name];
    if (regIdx < REG_POOL.length) {
      regMap[name] = REG_POOL[regIdx++];
      return regMap[name];
    }
    // Spill: use memory reference
    return `[MEM_${name}]`;
  }

  asmLines.push('; === Target Code (Pseudo x86 Assembly) ===');
  asmLines.push('');

  instrs.forEach((ins, idx) => {
    asmLines.push(`; --- Instruction ${idx + 1} ---`);

    if (ins.op === '=') {
      // Copy instruction: result = arg1
      const src = allocReg(ins.arg1);
      const dst = allocReg(ins.result);
      if (src !== dst) {
        asmLines.push(`  MOV  ${dst}, ${src}        ; ${ins.result} = ${ins.arg1}`);
      } else {
        asmLines.push(`  ; ${ins.result} already in ${src}`);
      }
      // If result is a named variable (not a temp), emit STORE
      if (!/^t\d+$/.test(ins.result)) {
        asmLines.push(`  STORE ${src}, [${ins.result}]`);
      }
    } else {
      // Operation
      const asmOp = opToAsm[ins.op] || ins.op.toUpperCase();
      const rd = allocReg(ins.result);
      const r1 = allocReg(ins.arg1);

      asmLines.push(`  LOAD  ${r1}, ${ins.arg1}`);

      // Handle unary operations (like INC, DEC, NOT)
      if (!ins.arg2 || ins.arg2 === '0' || ins.op === '++' || ins.op === '--' || ins.op === '!') {
        asmLines.push(`  ${asmOp.padEnd(6)} ${rd}, ${r1}         ; ${ins.result} = ${ins.op} ${ins.arg1}`);
      } else {
        // Binary operation
        const r2 = allocReg(ins.arg2);
        asmLines.push(`  LOAD  ${r2}, ${ins.arg2}`);
        asmLines.push(`  ${asmOp.padEnd(6)} ${rd}, ${r1}, ${r2}   ; ${ins.result} = ${ins.arg1} ${ins.op} ${ins.arg2}`);
      }
    }
  });

  asmLines.push('');
  asmLines.push('  HALT');

  // Build table for UI
  const tableRows = instrs.map((ins, i) => {
    if (ins.op === '=') {
      return {
        instruction: i + 1,
        operation: 'MOV',
        operand1: ins.arg1,
        operand2: '',
        result: ins.result,
      };
    }
    
    // Check if unary
    const isUnary = !ins.arg2 || ins.arg2 === '0' || ins.op === '++' || ins.op === '--' || ins.op === '!';
    
    return {
      instruction: i + 1,
      operation: opToAsm[ins.op] || ins.op,
      operand1: ins.arg1,
      operand2: isUnary ? '' : ins.arg2,
      result: ins.result,
    };
  });

  return {
    phase: 'target',
    table: tableRows,
    code: asmLines.join('\n'),
  };
}

module.exports = targetCode;
