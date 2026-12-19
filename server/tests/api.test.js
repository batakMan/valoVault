require('dotenv').config();
jest.setTimeout(20000);
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

let tokenA, tokenB, lineupId;

const lineup = {
  title: 'Test lineup', map: 'Ascent', agent: 'Sova', ability: 'Recon Bolt',
  side: 'Attack', site: 'A',
};

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST, { serverSelectionTimeoutMS: 8000 });
}, 20000);

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
}, 20000);

describe('Auth', () => {
  it('registers user A', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ username: 'usera', email: 'a@test.com', password: '123456' });
    expect(res.status).toBe(201);
    tokenA = res.body.token;
  });

  it('registers user B', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ username: 'userb', email: 'b@test.com', password: '123456' });
    tokenB = res.body.token;
    expect(res.status).toBe(201);
  });

  it('rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ username: 'usera', email: 'a@test.com', password: '123456' });
    expect(res.status).toBe(400);
  });

  it('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'a@test.com', password: 'wrongpass' });
    expect(res.status).toBe(401);
  });
});

describe('Lineups', () => {
  it('blocks creation without a token', async () => {
    const res = await request(app).post('/api/lineups').send(lineup);
    expect(res.status).toBe(401);
  });

  it('rejects a lineup with missing fields', async () => {
    const res = await request(app).post('/api/lineups')
      .set('Authorization', `Bearer ${tokenA}`).send({ title: 'only title' });
    expect(res.status).toBe(400);
  });

  it('creates a lineup', async () => {
    const res = await request(app).post('/api/lineups')
      .set('Authorization', `Bearer ${tokenA}`).send(lineup);
    expect(res.status).toBe(201);
    lineupId = res.body.data._id;
  });

  it('filters lineups by agent', async () => {
    const res = await request(app).get('/api/lineups?agent=Sova');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
  });

  it('forbids another user from editing (403)', async () => {
    const res = await request(app).put(`/api/lineups/${lineupId}`)
      .set('Authorization', `Bearer ${tokenB}`).send(lineup);
    expect(res.status).toBe(403);
  });

  it('toggles favorite', async () => {
    const res = await request(app).post(`/api/lineups/${lineupId}/favorite`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.body.favorites).toHaveLength(1);
  });

  it('lets the owner delete', async () => {
    const res = await request(app).delete(`/api/lineups/${lineupId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
  });
});

describe('Matches and stats', () => {
  it('creates matches and computes stats', async () => {
    const base = { map: 'Ascent', agent: 'Jett', assists: 3 };
    await request(app).post('/api/matches').set('Authorization', `Bearer ${tokenA}`)
      .send({ ...base, result: 'Win', kills: 20, deaths: 10 });
    await request(app).post('/api/matches').set('Authorization', `Bearer ${tokenA}`)
      .send({ ...base, result: 'Loss', kills: 10, deaths: 10 });

    const res = await request(app).get('/api/matches/stats')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.body.data.total).toBe(2);
    expect(res.body.data.winRate).toBe(50);
    expect(res.body.data.kd).toBe(1.5); // 30 kills / 20 deaths
  });

  it('keeps matches private between users', async () => {
    const res = await request(app).get('/api/matches')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.body.count).toBe(0);
  });
});