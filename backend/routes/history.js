const express = require('express');
const router = express.Router();

if (!global.memoryStore) global.memoryStore = [];

// GET /api/history — last 50 analyses, newest first
router.get('/', async (req, res) => {
  try {
    if (global.DB_CONNECTED) {
      const Analysis = require('../models/Analysis');
      const history = await Analysis.find()
        .sort({ timestamp: -1 })
        .limit(50)
        .select('expression phase timestamp _id');
      return res.status(200).json(history);
    }

    // In-memory fallback
    const history = global.memoryStore.map(({ _id, expression, phase, timestamp }) => ({
      _id, expression, phase, timestamp,
    }));
    return res.status(200).json(history);
  } catch (err) {
    console.error('[/history]', err);
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/history/:id — full result for one record
router.get('/:id', async (req, res) => {
  try {
    let record;

    if (global.DB_CONNECTED) {
      const Analysis = require('../models/Analysis');
      record = await Analysis.findById(req.params.id);
      if (!record) return res.status(404).json({ error: 'Record not found.' });

      const result = record.result;
      return res.status(200).json({
        id:         record._id,
        expression: record.expression,
        phase:      record.phase,
        timestamp:  record.timestamp,
        table:         result.table         || [],
        graph:         result.graph         || null,
        code:          result.code          || '',
        errors:        result.errors        || [],
        warnings:      result.warnings      || [],
        optimizations: result.optimizations || [],
      });
    }

    // In-memory fallback
    record = global.memoryStore.find((r) => r._id === req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found.' });

    const result = record.result;
    return res.status(200).json({
      id:         record._id,
      expression: record.expression,
      phase:      record.phase,
      timestamp:  record.timestamp,
      table:         result.table         || [],
      graph:         result.graph         || null,
      code:          result.code          || '',
      errors:        result.errors        || [],
      warnings:      result.warnings      || [],
      optimizations: result.optimizations || [],
    });
  } catch (err) {
    console.error('[/history/:id]', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
