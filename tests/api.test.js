import request from 'supertest';
import { createAppServer } from '../server.mjs';

describe('PulseWorks AI API Tests', () => {
  let app;

  beforeEach(() => {
    app = createAppServer();
  });

  afterEach((done) => {
    if (app && app.listening) {
      app.close(done);
    } else {
      done();
    }
  });

  describe('POST /api/register', () => {
    test('registers a new workspace and user with valid payload', async () => {
      const res = await request(app).post('/api/register').send({
        workspaceName: 'Quantum Lab',
        name: 'Maya Patel',
        email: 'maya@college.edu',
        password: 'securePassword1',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.workspaceName).toBe('Quantum Lab');
      expect(res.body.token).toBeTruthy();
      expect(res.body.user).toMatchObject({
        name: 'Maya Patel',
        email: 'maya@college.edu',
        role: 'Admin',
        initials: 'MP',
      });
      expect(res.body.user.password).toBeUndefined();
    });

    test('rejects invalid registration with missing fields or short password', async () => {
      const res = await request(app).post('/api/register').send({
        workspaceName: '',
        name: 'Maya',
        email: 'not-an-email',
        password: '12',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    test('rejects duplicate email registration with 409', async () => {
      const res = await request(app).post('/api/register').send({
        workspaceName: 'Duplicate WS',
        name: 'Kavya Sharma',
        email: 'name@college.edu',
        password: 'password123',
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.error).toMatch(/already exists/i);
    });
  });

  describe('POST /api/login', () => {
    test('logs in a valid user and returns a bearer token', async () => {
      const res = await request(app).post('/api/login').send({
        email: 'name@college.edu',
        password: 'password123',
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user.email).toBe('name@college.edu');
      expect(res.body.user.password).toBeUndefined();
    });

    test('rejects invalid password with 401', async () => {
      const res = await request(app).post('/api/login').send({
        email: 'name@college.edu',
        password: 'wrong-password',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Invalid email or password');
    });

    test('rejects missing credentials with 400', async () => {
      const res = await request(app).post('/api/login').send({
        email: '',
        password: '',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toMatch(/required/i);
    });
  });

  describe('GET /api/dashboard', () => {
    test('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/dashboard');
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Unauthorized');
    });

    test('rejects invalid bearer token with 401', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', 'Bearer invalid-token-123');
      expect(res.statusCode).toBe(401);
    });

    test('returns workspace tasks and activities for authenticated user', async () => {
      const loginRes = await request(app).post('/api/login').send({
        email: 'name@college.edu',
        password: 'password123',
      });
      const token = loginRes.body.token;

      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.workspaceName).toBe('PulseWorks AI');
      expect(Array.isArray(res.body.tasks)).toBe(true);
      expect(res.body.tasks.length).toBe(6);
      expect(Array.isArray(res.body.activities)).toBe(true);
    });

    test('filters dashboard tasks by status and search query', async () => {
      const loginRes = await request(app).post('/api/login').send({
        email: 'name@college.edu',
        password: 'password123',
      });
      const token = loginRes.body.token;

      const res = await request(app)
        .get('/api/dashboard?status=Doing&q=Q4')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.tasks).toHaveLength(1);
      expect(res.body.tasks[0].title).toBe('Prepare Q4 report');
    });
  });

  describe('GET /api/analytics', () => {
    test('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/analytics');
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toBe('Unauthorized');
    });

    test('returns accurate task analytics for authenticated user', async () => {
      const loginRes = await request(app).post('/api/login').send({
        email: 'name@college.edu',
        password: 'password123',
      });
      const token = loginRes.body.token;

      const res = await request(app)
        .get('/api/analytics')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({
        totalTasks: 6,
        completionRate: 33,
        inProgress: 2,
        highPriority: 1,
        byStatus: {
          'To do': 2,
          Doing: 2,
          Done: 2,
        },
      });
    });
  });
});
