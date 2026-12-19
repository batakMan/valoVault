const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    map: { type: String, required: true },
    agent: { type: String, required: true },
    mode: {
      type: String,
      enum: ['Competitive', 'Unrated', 'Premier', 'Swiftplay', 'Spike Rush', 'Deathmatch'],
      default: 'Competitive',
    },
    result: { type: String, enum: ['Win', 'Loss', 'Draw'], required: true },
    kills: { type: Number, required: true, min: 0 },
    deaths: { type: Number, required: true, min: 0 },
    assists: { type: Number, required: true, min: 0 },
    roundsWon: { type: Number, min: 0, default: 0 },
    roundsLost: { type: Number, min: 0, default: 0 },
    acs: { type: Number, min: 0, default: 0 },
    headshotPercent: { type: Number, min: 0, max: 100, default: 0 },
    notes: { type: String, maxlength: 300, default: '' },
    playedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Match', matchSchema);