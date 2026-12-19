require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Lineup = require('./models/Lineup');
const Match = require('./models/Match');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({}), Lineup.deleteMany({}), Match.deleteMany({})]);

  const user = await User.create({
    username: 'demo',
    email: 'demo@valovault.com',
    password: await bcrypt.hash('demo123', 10),
  });

  await Lineup.insertMany([
    { title: 'Sova recon from A-main', map: 'Ascent', agent: 'Sova', ability: 'Recon Bolt',
      side: 'Attack', site: 'A', description: 'Aim at the marked corner, 2 bounces.', createdBy: user._id },
    { title: 'Viper wall for B-site', map: 'Bind', agent: 'Viper', ability: 'Toxic Screen',
      side: 'Attack', site: 'B', description: 'Place from the tunnel entrance.', createdBy: user._id },
    { title: 'Killjoy post-plant nanoswarm', map: 'Haven', agent: 'Killjoy', ability: 'Nanoswarm',
      side: 'Defense', site: 'C', description: 'Covers default plant.', createdBy: user._id },
  ]);

  const base = { user: user._id, assists: 4, roundsWon: 13, roundsLost: 9, headshotPercent: 22 };
  await Match.insertMany([
    { ...base, map: 'Ascent', agent: 'Jett', result: 'Win', kills: 22, deaths: 14, acs: 280 },
    { ...base, map: 'Bind', agent: 'Sova', result: 'Loss', kills: 15, deaths: 17, acs: 210 },
    { ...base, map: 'Haven', agent: 'Jett', result: 'Win', kills: 25, deaths: 12, acs: 310 },
    { ...base, map: 'Ascent', agent: 'Viper', result: 'Win', kills: 14, deaths: 11, acs: 195 },
    { ...base, map: 'Bind', agent: 'Jett', result: 'Loss', kills: 18, deaths: 20, acs: 230 },
  ]);

  console.log('Seeded. Login: demo@valovault.com / demo123');
  await mongoose.disconnect();
}

seed().catch((e) => { console.error(e); process.exit(1); });