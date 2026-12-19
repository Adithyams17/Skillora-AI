import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import Event from '../src/models/Event.js';
import { seedDatabase } from '../src/utils/seedData.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-suite-jwt-secret-skillora';

let app;
let attendeeCookie;
let attendeeToken;
let organizerToken;
let adminToken;
let createdEventId;
let seededEventId;

describe('Skillora AI Full-Stack API Integration Tests', () => {
  before(async () => {
    await connectDB();
    app = createApp();
    const { events } = await seedDatabase({ silent: true, reset: true });
    seededEventId = events[0]._id.toString();
  });

  after(async () => {
    await disconnectDB();
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('POST /api/auth/register creates attendee and blocks public admin signup', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Learner',
      email: 'learner.test@skillora.dev',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      role: 'attendee',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'attendee');
    assert.ok(res.body.token);
    attendeeToken = res.body.token;
    attendeeCookie = res.headers['set-cookie'];

    const adminAttempt = await request(app).post('/api/auth/register').send({
      name: 'Fake Admin',
      email: 'fakeadmin@skillora.dev',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      role: 'admin',
    });
    assert.equal(adminAttempt.status, 400);
  });

  it('POST /api/auth/login authenticates and persists session via cookie & bearer', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'elena.organizer@skillora.dev',
      password: 'Organizer@Demo2026',
      rememberMe: true,
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.role, 'organizer');
    organizerToken = res.body.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', attendeeCookie);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'learner.test@skillora.dev');
  });

  it('Role-based access blocks attendee from organizer event creation and admin routes', async () => {
    const orgAttempt = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        title: 'Unauthorized Event',
        description: 'This event creation should fail for attendee users.',
        category: 'Web Development',
        date: new Date(Date.now() + 86400000 * 5).toISOString(),
        startTime: '10:00',
        endTime: '12:00',
        location: 'Online',
        capacity: 10,
        registrationDeadline: new Date(Date.now() + 86400000 * 4).toISOString(),
      });
    assert.equal(orgAttempt.status, 403);

    const adminAttempt = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${organizerToken}`);
    assert.equal(adminAttempt.status, 403);
  });

  it('Organizer can create, browse, and update an event', async () => {
    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        title: 'Applied AI Agents Workshop',
        description:
          'Hands-on workshop building reliable tool-calling agents and vector search pipelines.',
        category: 'Artificial Intelligence',
        requiredSkills: ['Python', 'LLM Engineering', 'APIs'],
        difficulty: 'Intermediate',
        date: new Date(Date.now() + 86400000 * 10).toISOString(),
        startTime: '10:00',
        endTime: '13:00',
        location: 'Skillora Studio',
        mode: 'Online',
        capacity: 2,
        registrationDeadline: new Date(Date.now() + 86400000 * 9).toISOString(),
      });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.event.availableSeats, 2);
    createdEventId = createRes.body.event._id;

    const listRes = await request(app).get('/api/events?search=Applied+AI+Agents');
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.events.some((e) => e._id === createdEventId));
  });

  it('Event registration decrements seats, prevents duplicates, and supports cancellation', async () => {
    const regRes = await request(app)
      .post(`/api/registrations/${createdEventId}`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.availableSeats, 1);

    // Duplicate registration check
    const dupRes = await request(app)
      .post(`/api/registrations/${createdEventId}`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    assert.equal(dupRes.status, 409);

    // Cancellation restores seat
    const cancelRes = await request(app)
      .delete(`/api/registrations/${createdEventId}`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.availableSeats, 2);

    // Re-registration after cancellation works
    const reRegRes = await request(app)
      .post(`/api/registrations/${createdEventId}`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    assert.equal(reRegRes.status, 201);
    assert.equal(reRegRes.body.availableSeats, 1);
  });

  it('Profile update, AI recommendations, skill-gap analysis, and 5-phase career roadmap work end-to-end', async () => {
    const profRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        skills: [
          { name: 'Python', level: 'Intermediate' },
          { name: 'JavaScript', level: 'Advanced' },
        ],
        careerGoal: 'AI Engineer',
        interests: ['Artificial Intelligence', 'Web Development'],
      });
    assert.equal(profRes.status, 200);

    const recRes = await request(app)
      .get('/api/ai/recommendations')
      .set('Authorization', `Bearer ${attendeeToken}`);
    assert.equal(recRes.status, 200);
    assert.ok(Array.isArray(recRes.body.recommendations));
    assert.ok(recRes.body.recommendations.length > 0);
    assert.ok(recRes.body.recommendations[0].matchPercentage >= 45);

    const gapRes = await request(app)
      .post('/api/ai/skill-gap-analysis')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        currentSkills: [
          { name: 'Python', level: 'Intermediate' },
          { name: 'JavaScript', level: 'Advanced' },
        ],
        targetRole: 'AI Engineer',
        yearsOfExperience: 2,
      });
    assert.equal(gapRes.status, 200);
    assert.equal(gapRes.body.analysis.targetRole, 'AI Engineer');
    assert.ok(Array.isArray(gapRes.body.analysis.missingSkills));
    assert.ok(Array.isArray(gapRes.body.analysis.radarComparison));

    const roadRes = await request(app)
      .post('/api/ai/career-roadmap')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        targetRole: 'AI Engineer',
        weeklyHours: 10,
        existingSkills: ['Python', 'JavaScript'],
        careerObjectives: 'Build production LLM systems',
      });
    assert.equal(roadRes.status, 200, JSON.stringify(roadRes.body));
    assert.equal(roadRes.body.roadmap.phases.length, 5);

    const firstItemId = roadRes.body.roadmap.phases[0].checklist[0].id;
    const toggleRes = await request(app)
      .patch('/api/ai/career-roadmap/checklist')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({ phaseNumber: 1, itemId: firstItemId, completed: true });
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.progress.completedTasks, 1);
    assert.ok(toggleRes.body.progress.percentage > 0);
  });

  it('Organizer analytics and Admin governance endpoints work with proper authorization', async () => {
    const orgAna = await request(app)
      .get('/api/analytics/organizer')
      .set('Authorization', `Bearer ${organizerToken}`);
    assert.equal(orgAna.status, 200);
    assert.ok(orgAna.body.summary.totalEvents >= 1);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@skillora.dev',
      password: 'Admin@Demo2026',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.token;

    const adminAna = await request(app)
      .get('/api/analytics/admin')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminAna.status, 200);
    assert.ok(adminAna.body.summary.totalEvents >= 20);

    const modRes = await request(app)
      .patch(`/api/admin/events/${seededEventId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'published' });
    assert.equal(modRes.status, 200);
  });

  it('Prevents overbooking when event reaches full capacity', async () => {
    const secondAttendee = await request(app).post('/api/auth/register').send({
      name: 'Second Learner',
      email: 'second.test@skillora.dev',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      role: 'attendee',
    });
    assert.equal(secondAttendee.status, 201);

    const thirdAttendee = await request(app).post('/api/auth/register').send({
      name: 'Third Learner',
      email: 'third.test@skillora.dev',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      role: 'attendee',
    });
    assert.equal(thirdAttendee.status, 201);

    // Event had capacity 2 and 1 booked -> 2nd attendee takes last seat
    const bookLast = await request(app)
      .post(`/api/registrations/${createdEventId}`)
      .set('Authorization', `Bearer ${secondAttendee.body.token}`);
    assert.equal(bookLast.status, 201);
    assert.equal(bookLast.body.availableSeats, 0);

    // 3rd attendee must be blocked (409 Conflict)
    const overbook = await request(app)
      .post(`/api/registrations/${createdEventId}`)
      .set('Authorization', `Bearer ${thirdAttendee.body.token}`);
    assert.equal(overbook.status, 409);
  });
});
