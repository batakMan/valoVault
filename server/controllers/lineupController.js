const Lineup = require('../models/Lineup');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const pick = require('../utils/pick');

const FIELDS = ['title', 'map', 'agent', 'ability', 'side', 'site', 'description', 'mediaUrl'];

exports.getLineups = asyncHandler(async (req, res) => {
  const filter = {};
  ['map', 'agent', 'side', 'site'].forEach((k) => {
    if (req.query[k]) filter[k] = String(req.query[k]); // String() blocks query-injection objects
  });
  // Title text search — case-insensitive substring match (escaped so special chars are literal)
  if (req.query.title) {
    filter.title = new RegExp(req.query.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  const lineups = await Lineup.find(filter).sort({ createdAt: -1 }).populate('createdBy', 'username');
  res.json({ success: true, count: lineups.length, data: lineups });
});

exports.getLineup = asyncHandler(async (req, res) => {
  const lineup = await Lineup.findById(req.params.id).populate('createdBy', 'username');
  if (!lineup) return res.status(404).json({ success: false, message: 'Lineup not found' });
  res.json({ success: true, data: lineup });
});

exports.createLineup = asyncHandler(async (req, res) => {
  const lineup = await Lineup.create({ ...pick(req.body, FIELDS), createdBy: req.userId });
  res.status(201).json({ success: true, data: lineup });
});

exports.updateLineup = asyncHandler(async (req, res) => {
  const lineup = await Lineup.findById(req.params.id);
  if (!lineup) return res.status(404).json({ success: false, message: 'Lineup not found' });
  if (lineup.createdBy.toString() !== req.userId) {
    return res.status(403).json({ success: false, message: 'You can only edit your own lineups' });
  }
  Object.assign(lineup, pick(req.body, FIELDS));
  await lineup.save(); // save() runs schema validation
  res.json({ success: true, data: lineup });
});

exports.deleteLineup = asyncHandler(async (req, res) => {
  const lineup = await Lineup.findById(req.params.id);
  if (!lineup) return res.status(404).json({ success: false, message: 'Lineup not found' });
  if (lineup.createdBy.toString() !== req.userId) {
    return res.status(403).json({ success: false, message: 'You can only delete your own lineups' });
  }
  await lineup.deleteOne();
  res.json({ success: true, message: 'Lineup deleted' });
});

exports.toggleFavorite = asyncHandler(async (req, res) => {
  const lineup = await Lineup.findById(req.params.id);
  if (!lineup) return res.status(404).json({ success: false, message: 'Lineup not found' });
  const user = await User.findById(req.userId);
  const idx = user.favorites.findIndex((id) => id.toString() === req.params.id);
  if (idx > -1) user.favorites.splice(idx, 1);
  else user.favorites.push(lineup._id);
  await user.save();
  res.json({ success: true, favorites: user.favorites });
});
