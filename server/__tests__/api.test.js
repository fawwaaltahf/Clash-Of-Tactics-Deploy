process.env.NODE_ENV = 'production';
process.env.JWT_SECRET = 'test-secret';
process.env.GOOGLE_CLIENT_ID = 'google-client-id';
process.env.COC_API_TOKEN = 'coc-token';
process.env.GEMINI_API_KEY = 'gemini-key';

const mockVerifyIdToken = jest.fn();
const mockGenerateContent = jest.fn();
const request = require('supertest');
const axios = require('axios');
const { User, Combo } = require('../models');
const { OAuth2Client } = require('google-auth-library');
const { GoogleGenAI } = require('@google/genai');
const { signToken } = require('../helpers/jwt');
const { hash, compare } = require('../helpers/bcrypt');
const { app } = require('../app');

jest.mock('axios', () => ({ get: jest.fn() }));
jest.mock('../models', () => ({
  User: { create: jest.fn(), findOne: jest.fn(), findOrCreate: jest.fn(), findByPk: jest.fn() },
  Combo: { findAll: jest.fn(), findByPk: jest.fn(), create: jest.fn() }
}));
jest.mock('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({ verifyIdToken: mockVerifyIdToken }))
}));
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: { generateContent: mockGenerateContent }
  }))
}));

const user = { id: 1, username: 'player', email: 'player@example.com', password: hash('hashed-password') };
const token = () => signToken({ id: user.id, email: user.email });
const combo = (overrides = {}) => ({
  id: 7, UserId: 1, title: 'Combo A', townHall: 15, mode: 'war', baseType: 'ring',
  army: [], spells: [], heroSetup: [], steps: [],
  update: jest.fn().mockImplementation(async function (values) { Object.assign(this, values); }),
  destroy: jest.fn(),
  ...overrides
});

beforeEach(() => {
  jest.clearAllMocks();
  User.findByPk.mockResolvedValue(user);
});

describe('authentication endpoints', () => {
  test('POST /register returns created user', async () => {
    User.create.mockResolvedValue(user);
    const response = await request(app).post('/register').send({ username: 'player', email: user.email, password: 'secret' });
    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 1, username: 'player', email: user.email });
  });

  test('POST /register returns 400 for model validation error', async () => {
    User.create.mockRejectedValue({ name: 'SequelizeValidationError', errors: [{ message: 'Username Required' }] });
    const response = await request(app).post('/register').send({});
    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Username Required');
  });

  test('POST /login returns token and rejects empty or invalid credentials', async () => {
    User.findOne.mockResolvedValue(user);
    const success = await request(app).post('/login').send({ email: user.email, password: 'hashed-password' });
    expect(success.status).toBe(200);
    expect(success.body.access_token).toBeTruthy();

    const empty = await request(app).post('/login').send({ email: '', password: '' });
    expect(empty.status).toBe(400);
    const invalid = await request(app).post('/login').send({ email: user.email, password: 'wrong' });
    expect(invalid.status).toBe(401);
    User.findOne.mockRejectedValueOnce(new Error('database down'));
    const failure = await request(app).post('/login').send({ email: user.email, password: 'secret' });
    expect(failure.status).toBe(500);
  });

  test('POST /google-login verifies token and returns access token', async () => {
    const verifyIdToken = mockVerifyIdToken;
    verifyIdToken.mockResolvedValue({ getPayload: () => ({ email: user.email, name: user.username }) });
    User.findOrCreate.mockResolvedValue([user, true]);
    const response = await request(app).post('/google-login').send({ google_token: 'valid-google-token' });
    expect(response.status).toBe(200);
    expect(response.body.access_token).toBeTruthy();
    expect(User.findOrCreate).toHaveBeenCalledWith(expect.objectContaining({ where: { email: user.email } }));
  });

  test('POST /google-login handles missing and invalid tokens', async () => {
    const missing = await request(app).post('/google-login').send({});
    expect(missing.status).toBe(400);
    const verifyIdToken = mockVerifyIdToken;
    verifyIdToken.mockRejectedValue(new Error('invalid Google token'));
    const invalid = await request(app).post('/google-login').send({ google_token: 'bad-token' });
    expect(invalid.status).toBe(500);
  });
});

describe('third party endpoints', () => {
  test('GET /coc/player/:tag returns player data with authentication', async () => {
    const player = {
      tag: '#ABC', name: 'Player', townHallLevel: 15, expLevel: 200, trophies: 5000,
      heroes: [{ name: 'Dragon Duke', level: 1 }], troops: [], spells: [],
      heroEquipment: [{ name: 'Fire Heart', level: 1 }, { name: 'Flame Blower', level: 1 }],
      pets: [{ name: 'Phoenix', level: 1 }]
    };
    axios.get.mockResolvedValue({ data: player });
    const response = await request(app).get('/coc/player/%23ABC').set('Authorization', `Bearer ${token()}`);
    expect(response.status).toBe(200);
    expect(response.body).toEqual(player);
    expect(axios.get).toHaveBeenCalledWith('https://api.clashofclans.com/v1/players/%23ABC', expect.any(Object));
  });

  test('GET /coc/player/:tag returns 404 and 500 for API failures', async () => {
    axios.get.mockRejectedValueOnce({ response: { status: 404 }, message: 'Not found' });
    const missing = await request(app).get('/coc/player/UNKNOWN').set('Authorization', `Bearer ${token()}`);
    expect(missing.status).toBe(404);
    axios.get.mockRejectedValueOnce(new Error('API unavailable'));
    const failed = await request(app).get('/coc/player/ABC').set('Authorization', `Bearer ${token()}`);
    expect(failed.status).toBe(500);
  });

  test('POST /ai/recommend parses Gemini JSON and handles invalid output', async () => {
    const generateContent = mockGenerateContent;
    generateContent.mockResolvedValue({ text: '```json\n{"title":"Air Combo","townHall":15,"mode":"war","baseType":"ring","army":[],"spells":[],"heroSetup":[],"steps":[]}\n```' });
    const response = await request(app).post('/ai/recommend').set('Authorization', `Bearer ${token()}`).send({ townHall: 15, heroes: [], troops: [], spells: [], heroEquipment: [], mode: 'war', baseType: 'ring' });
    expect(response.status).toBe(200);
    expect(response.body.title).toBe('Air Combo');
    expect(mockGenerateContent.mock.calls[0][0].contents).toContain('Dragon Duke');

    generateContent.mockResolvedValueOnce({ text: 'not json' });
    const invalid = await request(app).post('/ai/recommend').set('Authorization', `Bearer ${token()}`).send({});
    expect(invalid.status).toBe(500);
    generateContent.mockRejectedValueOnce(new Error('Gemini unavailable'));
    const failed = await request(app).post('/ai/recommend').set('Authorization', `Bearer ${token()}`).send({});
    expect(failed.status).toBe(500);
  });

  test('protected endpoints return 401 without a valid token', async () => {
    const missing = await request(app).get('/combos');
    expect(missing.status).toBe(401);
    const invalid = await request(app).get('/combos').set('Authorization', 'Bearer invalid-token');
    expect(invalid.status).toBe(401);
  });
});

describe('combo endpoints', () => {
  test('GET /combos returns current user combos ordered newest first', async () => {
    Combo.findAll.mockResolvedValue([combo()]);
    const response = await request(app).get('/combos').set('Authorization', `Bearer ${token()}`);
    expect(response.status).toBe(200);
    expect(Combo.findAll).toHaveBeenCalledWith({ where: { UserId: 1 }, order: [['createdAt', 'DESC']] });
  });

  test('GET /combos handles server errors', async () => {
    Combo.findAll.mockRejectedValue(new Error('database down'));
    const response = await request(app).get('/combos').set('Authorization', `Bearer ${token()}`);
    expect(response.status).toBe(500);
  });

  test('GET /combos/:id returns combo, 404 when missing and 403 for another owner', async () => {
    Combo.findByPk.mockResolvedValueOnce(combo());
    const success = await request(app).get('/combos/7').set('Authorization', `Bearer ${token()}`);
    expect(success.status).toBe(200);
    Combo.findByPk.mockResolvedValueOnce(null);
    const missing = await request(app).get('/combos/8').set('Authorization', `Bearer ${token()}`);
    expect(missing.status).toBe(404);
    Combo.findByPk.mockResolvedValueOnce(combo({ UserId: 2 }));
    const forbidden = await request(app).get('/combos/9').set('Authorization', `Bearer ${token()}`);
    expect(forbidden.status).toBe(403);
  });

  test('POST /combos creates combo for signed in user', async () => {
    Combo.create.mockImplementation(async (values) => combo(values));
    const response = await request(app).post('/combos').set('Authorization', `Bearer ${token()}`).send({ title: 'Combo A', townHall: 15, mode: 'war', baseType: 'ring', army: [], spells: [], steps: [] });
    expect(response.status).toBe(201);
    expect(Combo.create).toHaveBeenCalledWith(expect.objectContaining({ UserId: 1, title: 'Combo A', heroSetup: [] }));
  });

  test('POST /combos handles database failure', async () => {
    Combo.create.mockRejectedValue(new Error('database down'));
    const response = await request(app).post('/combos').set('Authorization', `Bearer ${token()}`).send({});
    expect(response.status).toBe(500);
  });

  test('PATCH /combos/:id updates owned combo and handles missing or forbidden combo', async () => {
    const item = combo();
    Combo.findByPk.mockResolvedValueOnce(item);
    const success = await request(app).patch('/combos/7').set('Authorization', `Bearer ${token()}`).send({ title: 'Updated' });
    expect(success.status).toBe(200);
    expect(item.update).toHaveBeenCalledWith(expect.objectContaining({ title: 'Updated', heroSetup: [] }));
    Combo.findByPk.mockResolvedValueOnce(null);
    const missing = await request(app).patch('/combos/8').set('Authorization', `Bearer ${token()}`).send({});
    expect(missing.status).toBe(404);
    Combo.findByPk.mockResolvedValueOnce(combo({ UserId: 2 }));
    const forbidden = await request(app).patch('/combos/9').set('Authorization', `Bearer ${token()}`).send({});
    expect(forbidden.status).toBe(403);
  });

  test('PATCH /combos/:id handles update errors', async () => {
    const item = combo({ update: jest.fn().mockRejectedValue(new Error('update failed')) });
    Combo.findByPk.mockResolvedValue(item);
    const response = await request(app).patch('/combos/7').set('Authorization', `Bearer ${token()}`).send({ title: 'Updated' });
    expect(response.status).toBe(500);
  });

  test('DELETE /combos/:id deletes owned combo and handles missing or forbidden combo', async () => {
    const item = combo();
    Combo.findByPk.mockResolvedValueOnce(item);
    const success = await request(app).delete('/combos/7').set('Authorization', `Bearer ${token()}`);
    expect(success.status).toBe(200);
    expect(success.body.message).toBe('Combo deleted successfully');
    expect(item.destroy).toHaveBeenCalled();
    Combo.findByPk.mockResolvedValueOnce(null);
    const missing = await request(app).delete('/combos/8').set('Authorization', `Bearer ${token()}`);
    expect(missing.status).toBe(404);
    Combo.findByPk.mockResolvedValueOnce(combo({ UserId: 2 }));
    const forbidden = await request(app).delete('/combos/9').set('Authorization', `Bearer ${token()}`);
    expect(forbidden.status).toBe(403);
  });

  test('DELETE /combos/:id handles database errors', async () => {
    const item = combo({ destroy: jest.fn().mockRejectedValue(new Error('delete failed')) });
    Combo.findByPk.mockResolvedValue(item);
    const response = await request(app).delete('/combos/7').set('Authorization', `Bearer ${token()}`);
    expect(response.status).toBe(500);
  });
});

test('bcrypt helper hashes and compares passwords', () => {
  const hashed = hash('secret');
  expect(hashed).not.toBe('secret');
  expect(compare('secret', hashed)).toBe(true);
  expect(compare('wrong', hashed)).toBe(false);
});

