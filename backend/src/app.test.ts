import './testEnv';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { app } from './app';

const prisma = new PrismaClient();

describe('API integration', () => {
  let patientAccessToken = '';
  let patientRefreshToken = '';
  let providerAccessToken = '';

  before(async () => {
    await prisma.$connect();
  });

  after(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.refreshToken.deleteMany();
    await prisma.questionnaireSubmission.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();
  });

  it('register/login/refresh/logout flow works', async () => {
    const registerResponse = await request(app).post('/api/auth/register').send({
      email: 'patient@example.com',
      password: 'Str0ngPass123',
      fullName: 'Patient Demo',
    });

    assert.equal(registerResponse.status, 201);
    assert.equal(typeof registerResponse.body.accessToken, 'string');
    assert.equal(typeof registerResponse.body.refreshToken, 'string');
    patientAccessToken = registerResponse.body.accessToken;
    patientRefreshToken = registerResponse.body.refreshToken;

    const meResponse = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${patientAccessToken}`);
    assert.equal(meResponse.status, 200);
    assert.equal(meResponse.body.email, 'patient@example.com');

    const refreshResponse = await request(app).post('/api/auth/refresh').send({ refreshToken: patientRefreshToken });
    assert.equal(refreshResponse.status, 200);
    assert.equal(typeof refreshResponse.body.accessToken, 'string');

    const logoutResponse = await request(app).post('/api/auth/logout').send({ refreshToken: patientRefreshToken });
    assert.equal(logoutResponse.status, 204);
  });

  it('persists questionnaire submissions and bookings with provider visibility', async () => {
    const patientResponse = await request(app).post('/api/auth/register').send({
      email: 'patient2@example.com',
      password: 'Str0ngPass123',
      fullName: 'Patient Two',
    });
    patientAccessToken = patientResponse.body.accessToken;

    const providerPasswordHash = await bcrypt.hash('Str0ngPass123', 12);
    await prisma.user.create({
      data: {
        email: 'provider@example.com',
        passwordHash: providerPasswordHash,
        fullName: 'Provider One',
        role: 'PROVIDER',
      },
    });
    const providerLogin = await request(app).post('/api/auth/login').send({
      email: 'provider@example.com',
      password: 'Str0ngPass123',
    });
    assert.equal(providerLogin.status, 200);
    providerAccessToken = providerLogin.body.accessToken;

    const submitResponse = await request(app)
      .post('/api/questionnaire/submissions')
      .set('Authorization', `Bearer ${patientAccessToken}`)
      .send({
        questionnaire: 'SCREENER',
        responses: { q1: 2, q2: 1 },
        imbalanceScore: 42,
        affectedSystems: ['thyroid', 'adrenal'],
        completed: true,
      });
    assert.equal(submitResponse.status, 201);

    const latestResponse = await request(app)
      .get('/api/questionnaire/submissions/latest')
      .set('Authorization', `Bearer ${patientAccessToken}`);
    assert.equal(latestResponse.status, 200);
    assert.equal(latestResponse.body.imbalanceScore, 42);

    const bookingResponse = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${patientAccessToken}`)
      .send({ requestedFor: new Date().toISOString(), notes: 'Initial consult' });
    assert.equal(bookingResponse.status, 201);

    const providerPatientsResponse = await request(app)
      .get('/api/provider/patients')
      .set('Authorization', `Bearer ${providerAccessToken}`);
    assert.equal(providerPatientsResponse.status, 200);
    assert.ok(providerPatientsResponse.body.length > 0);
  });

  it('bootstrap-staff rejects an invalid secret', async () => {
    const res = await request(app).post('/api/auth/bootstrap-staff').send({
      secret: 'wrong-bootstrap-secret-value',
      email: 'boot1@example.com',
      password: 'Str0ngPass123',
      fullName: 'Staff One',
      role: 'PROVIDER',
    });
    assert.equal(res.status, 403);
  });

  it('bootstrap-staff creates a provider when the secret matches', async () => {
    const secret = process.env.STAFF_BOOTSTRAP_SECRET;
    assert.ok(typeof secret === 'string' && secret.length > 0);
    const res = await request(app).post('/api/auth/bootstrap-staff').send({
      secret,
      email: 'boot2@example.com',
      password: 'Str0ngPass123',
      fullName: 'Staff Two',
      role: 'PROVIDER',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'PROVIDER');
    assert.equal(typeof res.body.accessToken, 'string');
  });
});
