const mongoose = require('mongoose');

const AnalysisSchema = new mongoose.Schema({
  expression: {
    type: String,
    required: true,
    trim: true,
  },
  phase: {
    type: String,
    required: true,
    enum: ['lexical', 'syntax', 'semantic', 'intermediate', 'optimization', 'target'],
  },
  result: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Analysis', AnalysisSchema);
