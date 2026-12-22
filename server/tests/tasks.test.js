process.env.NODE_ENV = 'test';

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const Task = require('../models/Task');
const { connectTestDb, clearTestDb, closeTestDb } = require('./testDb');

beforeAll(connectTestDb);
afterEach(clearTestDb);
afterAll(closeTestDb);

/** Inserts a task straight into the database so each test starts from a known state. */
function seedTask(overrides = {}) {
  return Task.create({
    title: 'Write project report',
    description: 'Summarise the sprint',
    priority: 'High',
    status: 'Pending',
    dueDate: '2030-01-15',
    ...overrides,
  });
}

describe('POST /api/tasks', () => {
  it('creates a valid task and stores it in MongoDB', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: '  Buy groceries  ', description: 'Milk and eggs', priority: 'Low', dueDate: '2030-05-01' })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      title: 'Buy groceries', // trimmed
      description: 'Milk and eggs',
      priority: 'Low',
      status: 'Pending', // default
    });
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.createdAt).toBeDefined();
    expect(res.body.data.updatedAt).toBeDefined();

    const saved = await Task.findById(res.body.data._id);
    expect(saved).not.toBeNull();
    expect(saved.title).toBe('Buy groceries');
  });

  it('rejects a task without a title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ description: 'No title here', priority: 'High' })
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.errors.title).toBe('Title is required');
    expect(await Task.countDocuments()).toBe(0);
  });

  it('rejects invalid priority, status and due date values', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Bad values', priority: 'Urgent', status: 'Done', dueDate: 'not-a-date' })
      .expect(400);

    expect(Object.keys(res.body.errors).sort()).toEqual(['dueDate', 'priority', 'status']);
    expect(await Task.countDocuments()).toBe(0);
  });

  it('enforces schema validation at the model level as well', async () => {
    await expect(Task.create({ title: 'Model check', priority: 'Urgent' })).rejects.toThrow(
      'Priority must be Low, Medium or High'
    );
  });
});

describe('GET /api/tasks', () => {
  it('retrieves all tasks', async () => {
    await seedTask({ title: 'Task A' });
    await seedTask({ title: 'Task B' });

    const res = await request(app).get('/api/tasks').expect(200);

    expect(res.body.count).toBe(2);
    expect(res.body.data.map((task) => task.title).sort()).toEqual(['Task A', 'Task B']);
  });

  it('combines search, status and priority filters', async () => {
    await seedTask({ title: 'Prepare slides', status: 'Pending', priority: 'High' });
    await seedTask({ title: 'Prepare report', status: 'Completed', priority: 'High' });
    await seedTask({ title: 'Prepare lunch', status: 'Pending', priority: 'Low' });
    await seedTask({ title: 'Gym session', status: 'Pending', priority: 'High' });

    const res = await request(app)
      .get('/api/tasks')
      .query({ search: 'prepare', status: 'Pending', priority: 'High' })
      .expect(200);

    expect(res.body.count).toBe(1);
    expect(res.body.data[0].title).toBe('Prepare slides');
  });

  it('sorts by due date with tasks without a due date last', async () => {
    await seedTask({ title: 'No date', dueDate: null });
    await seedTask({ title: 'Later', dueDate: '2030-12-01' });
    await seedTask({ title: 'Sooner', dueDate: '2030-02-01' });

    const res = await request(app).get('/api/tasks').query({ sort: 'dueDate' }).expect(200);

    expect(res.body.data.map((task) => task.title)).toEqual(['Sooner', 'Later', 'No date']);
  });

  it('sorts by newest and oldest', async () => {
    await seedTask({ title: 'First' });
    await new Promise((resolve) => setTimeout(resolve, 15));
    await seedTask({ title: 'Second' });

    const newest = await request(app).get('/api/tasks').query({ sort: 'newest' }).expect(200);
    const oldest = await request(app).get('/api/tasks').query({ sort: 'oldest' }).expect(200);

    expect(newest.body.data[0].title).toBe('Second');
    expect(oldest.body.data[0].title).toBe('First');
  });

  it('rejects an unknown filter value', async () => {
    const res = await request(app).get('/api/tasks').query({ status: 'Archived' }).expect(400);
    expect(res.body.message).toMatch(/Invalid status filter/);
  });
});

describe('GET /api/tasks/:id', () => {
  it('retrieves a task by ID', async () => {
    const task = await seedTask();
    const res = await request(app).get(`/api/tasks/${task.id}`).expect(200);
    expect(res.body.data.title).toBe('Write project report');
  });

  it('returns 400 for an invalid task ID', async () => {
    const res = await request(app).get('/api/tasks/12345').expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid task ID: 12345');
  });

  it('returns 404 for a task that does not exist', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/tasks/${missingId}`).expect(404);
    expect(res.body.message).toBe('Task not found');
  });
});

describe('PUT /api/tasks/:id', () => {
  it('updates a task and returns the updated record', async () => {
    const task = await seedTask();

    const res = await request(app)
      .put(`/api/tasks/${task.id}`)
      .send({ title: 'Write final report', description: '', priority: 'Medium', status: 'In Progress', dueDate: null })
      .expect(200);

    expect(res.body.data).toMatchObject({
      title: 'Write final report',
      description: '',
      priority: 'Medium',
      status: 'In Progress',
      dueDate: null,
    });

    const saved = await Task.findById(task.id);
    expect(saved.title).toBe('Write final report');
    expect(saved.updatedAt.getTime()).toBeGreaterThanOrEqual(task.updatedAt.getTime());
  });

  it('rejects an update with an empty title', async () => {
    const task = await seedTask();
    await request(app).put(`/api/tasks/${task.id}`).send({ title: '   ' }).expect(400);
    expect((await Task.findById(task.id)).title).toBe('Write project report');
  });

  it('returns 404 when updating a task that does not exist', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    await request(app).put(`/api/tasks/${missingId}`).send({ title: 'Ghost' }).expect(404);
  });
});

describe('PATCH /api/tasks/:id/status', () => {
  it('updates only the task status', async () => {
    const task = await seedTask();

    const res = await request(app)
      .patch(`/api/tasks/${task.id}/status`)
      .send({ status: 'Completed' })
      .expect(200);

    expect(res.body.data.status).toBe('Completed');
    expect(res.body.data.title).toBe('Write project report');
    expect((await Task.findById(task.id)).status).toBe('Completed');
  });

  it('rejects an invalid status', async () => {
    const task = await seedTask();
    const res = await request(app).patch(`/api/tasks/${task.id}/status`).send({ status: 'Done' }).expect(400);
    expect(res.body.errors.status).toMatch(/Status must be one of/);
  });

  it('returns 400 for an invalid ID', async () => {
    await request(app).patch('/api/tasks/not-an-id/status').send({ status: 'Completed' }).expect(400);
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes a task from the database', async () => {
    const task = await seedTask();

    const res = await request(app).delete(`/api/tasks/${task.id}`).expect(200);

    expect(res.body.message).toBe('Task deleted successfully');
    expect(await Task.findById(task.id)).toBeNull();
  });

  it('returns 404 when deleting a task that does not exist', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    await request(app).delete(`/api/tasks/${missingId}`).expect(404);
  });
});

describe('GET /api/tasks/stats', () => {
  it('returns zeros when there are no tasks', async () => {
    const res = await request(app).get('/api/tasks/stats').expect(200);
    expect(res.body.data).toMatchObject({ total: 0, pending: 0, inProgress: 0, completed: 0, completionRate: 0 });
    expect(res.body.data.recentTasks).toEqual([]);
  });

  it('calculates statistics from database records', async () => {
    await seedTask({ status: 'Pending' });
    await seedTask({ status: 'In Progress' });
    await seedTask({ status: 'Completed' });
    await seedTask({ status: 'Completed' });

    const res = await request(app).get('/api/tasks/stats').expect(200);

    expect(res.body.data).toMatchObject({
      total: 4,
      pending: 1,
      inProgress: 1,
      completed: 2,
      completionRate: 50,
    });
    expect(res.body.data.recentTasks).toHaveLength(4);
  });
});

describe('Other routes', () => {
  it('reports health and database status', async () => {
    const res = await request(app).get('/api/health').expect(200);
    expect(res.body.database).toBe('connected');
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/unknown').expect(404);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title": ')
      .expect(400);
    expect(res.body.message).toBe('Request body must be valid JSON');
  });

  it('sends CORS headers to the configured frontend origin', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://localhost:5173').expect(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });
});
