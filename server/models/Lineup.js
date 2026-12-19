const mongoose = require('mongoose');

const lineupSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    map: { type: String, required: true },
    agent: { type: String, required: true },
    ability: { type: String, required: true, trim: true },
    side: { type: String, enum: ['Attack', 'Defense'], required: true },
    site: { type: String, enum: ['A', 'B', 'C', 'Mid'], required: true },
    description: { type: String, maxlength: 500, default: '' },
    mediaUrl: { type: String, trim: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lineup', lineupSchema);