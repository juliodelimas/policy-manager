const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store/policyRequestStore');

const validPayload = {
  fullName: 'John Doe',
  dateOfBirth: '1990-01-01',
  email: 'john@example.com',
  phone: '+1 (555) 123-4567',
  documentNumber: 'ABC12345',
  policyType: 'Life',
  annualIncome: 50000,
  smoker: false,
  coverageAmount: 500000,
};

beforeEach(() => store.clear());

// ATD-16: Submit a policy request
describe('ATD-16: POST /policy-requests', () => {
  it('should create a policy request and return 201 with id and status', async () => {
    const res = await request(app).post('/policy-requests').send(validPayload);
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.status).toBe('APPROVED');
    expect(res.body.fullName).toBe(validPayload.fullName);
  });

  it('should return PENDING_REVIEW for Life policy with smoker', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, smoker: true });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('PENDING_REVIEW');
  });

  it('should return APPROVED for non-Life policy with smoker', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, policyType: 'Auto', smoker: true });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('APPROVED');
  });
});

// ATD-17: Validate customer personal data
describe('ATD-17: Personal data validation', () => {
  it('should reject if fullName is missing', async () => {
    const { fullName, ...payload } = validPayload;
    const res = await request(app).post('/policy-requests').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('fullName')]));
  });

  it('should reject if fullName has less than 5 characters', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, fullName: 'Jo' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('fullName')]));
  });

  it('should reject if dateOfBirth is missing', async () => {
    const { dateOfBirth, ...payload } = validPayload;
    const res = await request(app).post('/policy-requests').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('dateOfBirth')]));
  });

  it('should reject if customer is under 18', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, dateOfBirth: '2015-01-01' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('18')]));
  });

  it('should reject invalid email format', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('email')]));
  });

  it('should reject invalid phone characters', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, phone: 'abc!!!' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('phone')]));
  });

  it('should reject if documentNumber is missing', async () => {
    const { documentNumber, ...payload } = validPayload;
    const res = await request(app).post('/policy-requests').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('documentNumber')]));
  });

  it('should reject invalid documentNumber format', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, documentNumber: '!@#$' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('documentNumber')]));
  });
});

// ATD-18: Validate policy eligibility rules
describe('ATD-18: Eligibility rules', () => {
  it('should reject invalid policyType', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, policyType: 'Pet' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('policyType')]));
  });

  it('should reject if annualIncome is 0 or less', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, annualIncome: 0 });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('annualIncome')]));
  });

  it('should reject if coverageAmount is 10000 or less', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, coverageAmount: 5000 });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('coverageAmount')]));
  });

  it('should reject Life policy for customer over 65', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, dateOfBirth: '1950-01-01' });
    expect(res.status).toBe(422);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('65')]));
  });

  it('should reject Life policy if coverageAmount > 20x annualIncome', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, annualIncome: 10000, coverageAmount: 250000 });
    expect(res.status).toBe(422);
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('20 times')]));
  });

  it('should accept Auto policy for customer over 65', async () => {
    const res = await request(app).post('/policy-requests').send({ ...validPayload, policyType: 'Auto', dateOfBirth: '1950-01-01' });
    expect(res.status).toBe(201);
  });
});

// ATD-19: Retrieve a policy request by id
describe('ATD-19: GET /policy-requests/:id', () => {
  it('should return the policy request by id', async () => {
    const created = await request(app).post('/policy-requests').send(validPayload);
    const res = await request(app).get(`/policy-requests/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(created.body.id);
    expect(res.body.fullName).toBe(validPayload.fullName);
    expect(res.body.status).toBeDefined();
  });

  it('should return 404 if policy request not found', async () => {
    const res = await request(app).get('/policy-requests/nonexistent-id');
    expect(res.status).toBe(404);
  });
});

// ATD-20: List policy requests
describe('ATD-20: GET /policy-requests', () => {
  it('should return an empty list when no requests exist', async () => {
    const res = await request(app).get('/policy-requests');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should return list with id, fullName, policyType and status', async () => {
    await request(app).post('/policy-requests').send(validPayload);
    await request(app).post('/policy-requests').send({ ...validPayload, fullName: 'Jane Smith', policyType: 'Home', coverageAmount: 50000 });

    const res = await request(app).get('/policy-requests');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0]).toHaveProperty('fullName');
    expect(res.body[0]).toHaveProperty('policyType');
    expect(res.body[0]).toHaveProperty('status');
    expect(res.body[0]).not.toHaveProperty('annualIncome');
  });
});
