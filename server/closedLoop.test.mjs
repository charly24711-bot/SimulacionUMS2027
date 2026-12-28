import assert from 'node:assert/strict';
import test from 'node:test';

const testDbPath = ':memory:';
process.env.UPMS_SQLITE_PATH = testDbPath;
process.env.TEACHER_PIN = 'TESTPIN2027';

const { createApiServer } = await import('./api-proxy.mjs');
const { closeAppDb, importLegacySnapshot, listForumPosts, listRecognitionRecords, listSessions } =
  await import('./appStore.mjs');
const { closeFsrsDb } = await import('./fsrsStore.mjs');
const { clearTeacherSessions } = await import('./teacherAuth.mjs');

async function startTestServer() {
  const server = createApiServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return { server, baseUrl };
}

test('Closed-loop SQLite WAL persistence, FSRS sync, and Teacher PIN auth', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    // 1. Health endpoint exposes SQLite WAL engine & auth capabilities without leaking PIN
    const healthResp = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthResp.status, 200);
    const health = await healthResp.json();
    assert.equal(health.ok, true);
    assert.equal(health.storageEngine, 'sqlite-wal');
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

    // 6. Sessions persistence + idempotent duplicate actaCode
    const sampleSession = {
      actaCode: 'UPMS-ANEAES-TEST-001',
      generatedAtIso: '2026-12-28T10:00:00.000Z',
      studentName: 'Ana Giménez',
      scenarioTitle: 'Hemorragia Masiva y Shock Hipovolémico',
      overallScore: 85,
      passed: true,
      upmsGrade: { numeric: 4, label: 'CUATRO' },
      durationSec: 210,
      criticalActionsMissed: [],
    };
    const postSession1 = await fetch(`${baseUrl}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sampleSession),
    });
    assert.equal(postSession1.status, 201);
    const s1 = await postSession1.json();
    assert.equal(s1.total, 1);

    const postSessionDup = await fetch(`${baseUrl}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sampleSession),
    });
    assert.equal(postSessionDup.status, 201);
    const sDup = await postSessionDup.json();
    assert.equal(sDup.total, 1);

    const listSessResp = await fetch(`${baseUrl}/api/sessions`);
    assert.equal(listSessResp.status, 200);
    const listSessData = await listSessResp.json();
    assert.equal(listSessData.sessions.length, 1);
    assert.equal(listSessData.sessions[0].actaCode, 'UPMS-ANEAES-TEST-001');

    // 7. Recognition record persistence
    const postRecResp = await fetch(`${baseUrl}/api/recognition`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Ana Giménez',
        unitNumber: 5,
        unitTitle: 'Evaluación Inicial y Paro Cardiorrespiratorio',
        patientName: 'Elena Duarte',
        criticalAsked: 5,
        criticalTotal: 5,
        coveragePercent: 100,
        distractors: 0,
        missedLabels: [],
        score: 95,
        level: 'Excelente',
      }),
    });
    assert.equal(postRecResp.status, 201);
    const postRecData = await postRecResp.json();
    assert.equal(postRecData.total, 1);

    // 8. Forum seed + create post + atomic reply
    const forumSeedResp = await fetch(`${baseUrl}/api/forum`);
    assert.equal(forumSeedResp.status, 200);
    const forumSeed = await forumSeedResp.json();
    assert.equal(forumSeed.posts.length, 1);
    assert.equal(forumSeed.posts[0].id, 'fp-seed-1');

    const createPostResp = await fetch(`${baseUrl}/api/forum`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        unitNumber: 6,
        authorName: 'Ana Giménez',
        role: 'estudiante',
        title: 'Duda sobre neumotórax a tensión',
        body: '¿Por qué no se pide radiografía antes de descomprimir?',
      }),
    });
    assert.equal(createPostResp.status, 201);
    const createdPost = (await createPostResp.json()).post;

    const replyResp = await fetch(`${baseUrl}/api/forum/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        postId: createdPost.id,
        authorName: 'Dr. Rolón',
        role: 'docente',
        text: 'Porque el diagnóstico es clínico y esperar imagen puede provocar paro.',
      }),
    });
    assert.equal(replyResp.status, 201);

    const forumAfterResp = await fetch(`${baseUrl}/api/forum`);
    const forumAfter = await forumAfterResp.json();
    assert.equal(forumAfter.posts.length, 2);
    const foundPost = forumAfter.posts.find((p) => p.id === createdPost.id);
    assert.equal(foundPost.replies.length, 1);

    // 9. Teacher-only routes reject unauthenticated requests with 401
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

    // 10. Wrong teacher PIN is rejected; valid PIN unlocks analytics, recognition, and CSVs
    const badAuth = await fetch(`${baseUrl}/api/teacher/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: 'WRONGPIN' }),
    });
    assert.equal(badAuth.status, 401);

    const okAuth = await fetch(`${baseUrl}/api/teacher/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: 'TESTPIN2027' }),
    });
    assert.equal(okAuth.status, 200);
    const authData = await okAuth.json();
    assert.equal(authData.ok, true);
    assert.ok(typeof authData.token === 'string' && authData.token.length >= 32);

    const analyticsResp = await fetch(`${baseUrl}/api/analytics`, {
      headers: { 'X-Teacher-Token': authData.token },
    });
    assert.equal(analyticsResp.status, 200);
    const analytics = await analyticsResp.json();
    assert.equal(analytics.total, 1);
    assert.equal(analytics.avgScore, 85);
    assert.equal(analytics.passRate, 100);

    const recListResp = await fetch(`${baseUrl}/api/recognition`, {
      headers: { 'X-Teacher-Token': authData.token },
    });
    assert.equal(recListResp.status, 200);
    const recList = await recListResp.json();
    assert.equal(recList.records.length, 1);

    const csvResp = await fetch(
      `${baseUrl}/api/analytics/csv?token=${encodeURIComponent(authData.token)}`,
    );
    assert.equal(csvResp.status, 200);
    const csvText = await csvResp.text();
    assert.ok(csvText.includes('UPMS-ANEAES-TEST-001'));

    // 11. Logout revokes token immediately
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
    closeAppDb(testDbPath);
  }
});

test('Legacy upms_db.json snapshot imports idempotently into SQLite WAL', () => {
  const legacySnapshot = {
    sessions: [
      {
        actaCode: 'LEGACY-001',
        generatedAtIso: '2026-12-20T10:00:00.000Z',
        studentName: 'Carlos Legacy',
        scenarioTitle: 'Paro FV',
        overallScore: 72,
        passed: true,
      },
    ],
    recognition: [
      {
        id: 'rec-legacy-1',
        createdAtIso: '2026-12-20T10:05:00.000Z',
        unitNumber: 4,
        studentName: 'Carlos Legacy',
        coveragePercent: 80,
      },
    ],
    forumPosts: [
      {
        id: 'fp-legacy-1',
        unitNumber: 4,
        authorName: 'Docente Legacy',
        role: 'docente',
        title: 'Hilo migrado',
        body: 'Contenido previo',
        createdAtIso: '2026-12-20T10:10:00.000Z',
        replies: [],
      },
    ],
  };

  try {
    const first = importLegacySnapshot(legacySnapshot, testDbPath);
    assert.deepEqual(first, { sessions: 1, recognition: 1, forumPosts: 1 });

    // Second import must be 100% idempotent (zero duplicates)
    const second = importLegacySnapshot(legacySnapshot, testDbPath);
    assert.deepEqual(second, { sessions: 0, recognition: 0, forumPosts: 0 });

    assert.equal(listSessions(50, testDbPath).length, 1);
    assert.equal(listRecognitionRecords(50, testDbPath).length, 1);
    assert.ok(listForumPosts(50, testDbPath).some((p) => p.id === 'fp-legacy-1'));
  } finally {
    closeAppDb(testDbPath);
  }
});
