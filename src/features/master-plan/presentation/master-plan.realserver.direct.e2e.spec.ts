import axios from 'axios';

describe('MasterPlanController (realserver direct e2e)', () => {
  const baseUrl = 'http://localhost:3000';
  let token = '';
  const unique = Date.now() + '-' + Math.floor(Math.random() * 10000);
  const adminEmail = `admin${unique}@test.com`;
  const companyEmail = `company${unique}@test.com`;
  const adminPassword = 'admin123';
  const registrationPayload = {
    company_nm: 'Test Company ' + unique,
    company_email: companyEmail,
    company_phone: '+1234567890',
    domain_url: `https://testcompany${unique}.com`,
    logo_url: `https://testcompany${unique}.com/logo.png`,
    admin_full_nm: 'Admin User',
    admin_email: adminEmail,
    admin_passwd_hash: adminPassword,
    admin_phone: '+0987654321',
    trial_days: 30
  };

  beforeAll(async () => {
    // Register user
    const regRes = await axios.post(baseUrl + '/auth/register', registrationPayload, { validateStatus: () => true });
    if (regRes.status !== 201 && regRes.status !== 200) {
      console.error('REGISTER ERROR', regRes.status, regRes.data);
    }
    expect([200, 201]).toContain(regRes.status);
    // Login user
    const loginRes = await axios.post(baseUrl + '/auth/login', {
      username: adminEmail,
      password: adminPassword
    }, { validateStatus: () => true });
    if (loginRes.status !== 200) {
      // Print error for debug
      console.error('LOGIN ERROR', loginRes.status, loginRes.data);
    }
    expect(loginRes.status).toBe(200);
    token = loginRes.data?.access_token || loginRes.data?.token || loginRes.data?.accessToken;
    expect(typeof token).toBe('string');
    // Print decoded JWT for debug
    try {
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString('utf8'));
      console.log('JWT PAYLOAD', payload);
    } catch (e) {
      console.log('JWT decode failed', e);
    }
  });

  it('GET /master-plan with all params (positive case)', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?limit=2&page=1&search=trial&sortBy=planCd&sortOrder=asc&fields=planCd,planNm',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    if (res.status !== 200) {
      console.error('MASTER-PLAN ERROR', res.status, res.data);
    }
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('data');
  });

  it('GET /master-plan with filter planNm', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?planNm=Basic',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('data');
  });

  it('GET /master-plan with filter description', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?description=paket',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('data');
  });

  it('GET /master-plan with filter price', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?price=100000',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('data');
  });

  it('GET /master-plan with filter isTrial', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?isTrial=true',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('data');
  });

  it('GET /master-plan with filter isActive', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?isActive=true',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('data');
  });

  it('GET /master-plan with combination filters', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?planNm=Basic&isActive=true&isTrial=false&price=100000',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('data');
  });

  it('GET /master-plan with edge params (limit=0)', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?limit=0&page=1',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('data');
  });

  it('GET /master-plan with invalid param (negative case)', async () => {
    const res = await axios.get(
      baseUrl + '/master-plan?limit=abc',
      { headers: { Authorization: `Bearer ${token}` }, validateStatus: () => true }
    );
    expect(res.status).toBe(400);
  });
});
