import assert from 'node:assert/strict';
import test from 'node:test';

const testDbPath = ':memory:';
process.env.UPMS_SQLITE_PATH = testDbPath;
process.env.TEACHER_PIN = 'TESTPIN2027';

const { createApiServer } = await import('./api-proxy.mjs');
const { closeFsrsDb } = await import('./fsrsStore.mjs');
const { clearTeacherSessions } = await import('./teacherAuth.mjs');

async function startTestServer() {
  const server = createApiServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return { server, baseUrl };
}

test('Closed-loop FSRS sync by cedula and Teacher PIN authentication', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    // 1. Health endpoint exposes new capabilities without leaking PIN
    const healthResp = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthResp.status, 200);
    const health = await healthResp.json();
    assert.equal(health.ok, true);
    assert.equal(health.fsrsSyncReady, true);
    assert.equal(health.teacherAuthEnabled, true);
    assert.equal(health.usingDefaultTeacherPin, false);
    assert.equal(JSON.stringify(health).includes('TESTPIN2027'), false);

    // 2. FSRS sync rejects missing cedula
    const badFsrs = await fetch(`${baseUrl}/api/fsrs`);
    assert.equal(badFsrs.status, 400);

    // 3. Student A saves simulation error card from lab kiosk with formatted cedula
    const kioskDeck = {
      'fc-ofidismo-paraguay': {
        cardId: 'fc-ofidismo-paraguay',
        stabilityDays: 0,
        difficulty: 5,
        reps: 0,
        lapses: 1,
        dueAtIso: '2026-12-27T18:00:00.000Z',
        source: 'simulation_error',
      },
    };
    const putResp = await fetch(`${baseUrl}/api/fsrs`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cedula: '4.521.890',
        studentName: 'Ana Giménez',
        deck: kioskDeck,
      }),
    });
    assert.equal(putResp.status, 200);
    const putData = await putResp.json();
    assert.equal(putData.cedula, '4521890');
    assert.equal(putData.deck['fc-ofidismo-paraguay'].source, 'simulation_error');

    // 4. Student A opens portal on mobile with unformatted cedula and retrieves synced deck
    const getResp = await fetch(`${baseUrl}/api/fsrs?cedula=4521890`);
    assert.equal(getResp.status, 200);
    const getData = await getResp.json();
    assert.equal(getData.cedula, '4521890');
    assert.equal(getData.studentName, 'Ana Giménez');
    assert.equal(getData.deck['fc-ofidismo-paraguay'].lapses, 1);

    // 5. Student B on shared kiosk has completely isolated deck
    const otherResp = await fetch(`${baseUrl}/api/fsrs?cedula=9.888.777`);
    assert.equal(otherResp.status, 200);
    const otherData = await otherResp.json();
    assert.deepEqual(otherData.deck, {});

    // 6. Teacher-only routes reject unauthenticated requests with 401
    for (const protectedPath of [
      '/api/analytics',
      '/api/analytics/csv',
      '/api/recognition',
      '/api/export/recognition.csv',
      '/api/export/sessions.csv',
      '/api/live/snapshot',
      '/api/live/stream',
    ]) {
      const r = await fetch(`${baseUrl}${protectedPath}`);
      assert.equal(r.status, 401, `Expected 401 for ${protectedPath}`);
    }

    const unauthFeedback = await fetch(`${baseUrl}/api/live/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attemptId: 'att-1', note: 'test' }),
    });
    assert.equal(unauthFeedback.status, 401);

    // 7. Wrong teacher PIN is rejected
    const badAuth = await fetch(`${baseUrl}/api/teacher/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: 'WRONGPIN' }),
    });
    assert.equal(badAuth.status, 401);

    // 8. Valid teacher PIN grants token and unlocks protected endpoints
    const okAuth = await fetch(`${baseUrl}/api/teacher/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: 'TESTPIN2027' }),
    });
    assert.equal(okAuth.status, 200);
    const authData = await okAuth.json();
    assert.equal(authData.ok, true);
    assert.ok(typeof authData.token === 'string' && authData.token.length >= 32);

    const sessionCheck = await fetch(`${baseUrl}/api/teacher/session`, {
      headers: { 'X-Teacher-Token': authData.token },
    });
    assert.equal(sessionCheck.status, 200);

    const analyticsResp = await fetch(`${baseUrl}/api/analytics`, {
      headers: { 'X-Teacher-Token': authData.token },
    });
    assert.equal(analyticsResp.status, 200);

    const csvResp = await fetch(
      `${baseUrl}/api/analytics/csv?token=${encodeURIComponent(authData.token)}`,
    );
    assert.equal(csvResp.status, 200);
    const csvText = await csvResp.text();
    assert.ok(csvText.includes('Acta,Fecha,Estudiante'));

    // 9. Logout revokes token immediately
    const logoutResp = await fetch(`${baseUrl}/api/teacher/logout`, {
      method: 'POST',
      headers: { 'X-Teacher-Token': authData.token },
    });
    assert.equal(logoutResp.status, 200);

    const afterLogout = await fetch(`${baseUrl}/api/teacher/session`, {
      headers: { 'X-Teacher-Token': authData.token },
    });
    assert.equal(afterLogout.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    clearTeacherSessions();
    closeFsrsDb(testDbPath);
  }
});
