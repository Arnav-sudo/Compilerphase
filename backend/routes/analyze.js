const express = require('express');
const router = express.Router();

const lexer        = require('../compiler/lexer');
const parser       = require('../compiler/parser');
const semantic     = require('../compiler/semantic');
const intermediate = require('../compiler/intermediate');
const optimizer    = require('../compiler/optimizer');
const targetCode   = require('../compiler/targetCode');

// In-memory fallback store (shared via global)
if (!global.memoryStore) global.memoryStore = [];

const phaseHandlers = {
  lexical:      lexer,
  syntax:       parser,
  semantic:     semantic,
  intermediate: intermediate,
  optimization: optimizer,
  target:       targetCode,
};

// POST /api/analyze
router.post('/', async (req, res) => {
  try {
    const { expression, phase } = req.body;

    if (!expression || !phase) {
      return res.status(400).json({ error: 'expression and phase are required.' });
    }

    const handler = phaseHandlers[phase];
    if (!handler) {
      return res.status(400).json({ error: `Unknown phase: '${phase}'` });
    }

    const result = handler(expression.trim());

    let savedId;

    if (global.DB_CONNECTED) {
      // Persist to MongoDB
      const Analysis = require('../models/Analysis');
      const record = await Analysis.create({ expression: expression.trim(), phase, result });
      savedId = record._id;
    } else {
      // In-memory fallback
      const record = {
        _id: `mem_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        expression: expression.trim(),
        phase,
        result,
        timestamp: new Date(),
      };
      global.memoryStore.unshift(record);
      if (global.memoryStore.length > 50) global.memoryStore.pop(); // cap at 50
      savedId = record._id;
    }

    return res.status(200).json({
      id: savedId,
      phase: result.phase,
      table:         result.table         || [],
      graph:         result.graph         || null,
      code:          result.code          || '',
      errors:        result.errors        || [],
      warnings:      result.warnings      || [],
      optimizations: result.optimizations || [],
    });
  } catch (err) {
    console.error('[/analyze]', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
