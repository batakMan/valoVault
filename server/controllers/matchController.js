const mongoose = require('mongoose');
const Match = require('../models/Match');
const asyncHandler = require('../utils/asyncHandler');
const pick = require('../utils/pick');

const FIELDS = ['map', 'agent', 'mode', 'result', 'kills', 'deaths', 'assists',
  'roundsWon', 'roundsLost', 'acs', 'headshotPercent', 'notes', 'playedAt'];

exports.getMatches = asyncHandler(async (req, res) => {
  const filter = { user: req.userId };
  ['map', 'agent', 'result'].forEach((k) => {
    if (req.query[k]) filter[k] = String(req.query[k]);
  });
  const matches = await Match.find(filter).sort({ playedAt: -1 });
  res.json({ success: true, count: matches.length, data: matches });
});

exports.getMatch = asyncHandler(async (req, res) => {
  const match = await Match.findOne({ _id: req.params.id, user: req.userId });
  if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
  res.json({ success: true, data: match });
});

exports.createMatch = asyncHandler(async (req, res) => {
  const match = await Match.create({ ...pick(req.body, FIELDS), user: req.userId });
  res.status(201).json({ success: true, data: match });
});

exports.updateMatch = asyncHandler(async (req, res) => {
  const match = await Match.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    pick(req.body, FIELDS),
    { new: true, runValidators: true }
  );
  if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
  res.json({ success: true, data: match });
});

exports.deleteMatch = asyncHandler(async (req, res) => {
  const match = await Match.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!match) return res.status(404).json({ success: false, message: 'Match not found' });
  res.json({ success: true, message: 'Match deleted' });
});

// Dashboard numbers, calculated inside MongoDB using aggregation
exports.getStats = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const isWin = { $sum: { $cond: [{ $eq: ['$result', 'Win'] }, 1, 0] } };

  const [overall] = await Match.aggregate([
    { $match: { user: userId } },
    { $group: {
        _id: null, total: { $sum: 1 }, wins: isWin,
        kills: { $sum: '$kills' }, deaths: { $sum: '$deaths' },
        avgAcs: { $avg: '$acs' }, avgHs: { $avg: '$headshotPercent' },
    } },
  ]);

  if (!overall) {
    return res.json({ success: true, data: { total: 0, byAgent: [], byMap: [] } });
  }

  const group = (field) => Match.aggregate([
    { $match: { user: userId } },
    { $group: { _id: field, games: { $sum: 1 }, wins: isWin } },
    { $sort: { games: -1 } },
  ]);
  const [byAgent, byMap] = await Promise.all([group('$agent'), group('$map')]);

  res.json({
    success: true,
    data: {
      total: overall.total,
      winRate: Math.round((overall.wins / overall.total) * 100),
      kd: overall.deaths ? +(overall.kills / overall.deaths).toFixed(2) : overall.kills,
      avgAcs: Math.round(overall.avgAcs),
      avgHeadshot: Math.round(overall.avgHs),
      byAgent, byMap,
    },
  });
});