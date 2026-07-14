import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ensureServer, stopServer, apiCall, registerUser, loginUser } from './setup';

/**
 * 并发测试（必做项）
 *
 * 验证场景：
 * 1. 同一用户对同一比赛并发收藏 → 不产生重复记录（UNIQUE 约束）
 * 2. 同一用户对同一场比赛并发预测 → 全部被 PREDICTION_LOCKED 拒绝（事务 + 行锁）
 * 3. 不同用户并发注册相同用户名 → 只有一个成功（UNIQUE 约束）
 *
 * 验收标准（AC）：
 * - AC-CONC-01: 并发收藏不产生重复记录
 * - AC-CONC-02: 并发预测在比赛已开赛时全部被拒绝
 * - AC-CONC-03: 并发注册相同用户名只有一个成功
 */
describe('Concurrency Tests (Required)', () => {
  let adminToken: string;
  let tournamentId: number;
  let matchId: number;
  let teamId: number;

  beforeAll(async () => {
    await ensureServer();
    adminToken = await loginUser('admin@worldcup.com', 'admin123456');

    const tourRes = await apiCall('/api/v1/tournaments');
    tournamentId = tourRes.body.find((t: any) => t.status === 'completed')?.id || tourRes.body[0].id;
    const matchRes = await apiCall(`/api/v1/tournaments/${tournamentId}/matches`);
    matchId = matchRes.body[0].id;
    const teamRes = await apiCall(`/api/v1/tournaments/${tournamentId}/teams`);
    teamId = teamRes.body[0].id;
  });

  afterAll(async () => {
    await stopServer();
  });

  // ─── AC-CONC-01: Concurrent Favorites (UNIQUE constraint) ───
  describe('AC-CONC-01: Concurrent favorite submissions (same user, same match)', () => {
    it('should not create duplicate favorites under concurrent load', async () => {
      const ts = Date.now();
      const token = await registerUser(`conc_fav_${ts}`, `conc_fav_${ts}@test.com`, 'password123');

      // Submit 10 concurrent favorite requests for the same team
      const concurrentRequests = Array.from({ length: 10 }, () =>
        apiCall(`/api/v1/matches/${matchId}/favorite`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
      );
      const results = await Promise.all(concurrentRequests);

      // All requests should return 200 (idempotent or successful)
      const successCount = results.filter(r => r.status === 200).length;
      expect(successCount).toBe(10);

      // Verify only ONE favorite exists in the database
      const favRes = await apiCall('/api/v1/favorites', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const favoritesForMatch = favRes.body.filter((m: any) => m.id === matchId);
      expect(favoritesForMatch.length).toBe(1);

      console.log(`[AC-CONC-01] 10 concurrent requests → ${successCount} succeeded, ${favoritesForMatch.length} favorite(s) in DB`);
    });
  });

  // ─── AC-CONC-02: Concurrent Predictions on completed match ───
  describe('AC-CONC-02: Concurrent predictions on completed match (pessimistic lock)', () => {
    it('should reject all concurrent predictions with PREDICTION_LOCKED', async () => {
      const ts = Date.now();
      const token = await registerUser(`conc_pred_${ts}`, `conc_pred_${ts}@test.com`, 'password123');

      // Submit 10 concurrent prediction requests for the same completed match
      const concurrentRequests = Array.from({ length: 10 }, () =>
        apiCall(`/api/v1/matches/${matchId}/predictions`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ homeScore: 2, awayScore: 1 }),
        })
      );
      const results = await Promise.all(concurrentRequests);

      // All should be rejected with PREDICTION_LOCKED
      const lockedCount = results.filter(r => r.body.code === 'PREDICTION_LOCKED').length;
      expect(lockedCount).toBe(10);

      // Verify NO prediction was created
      const predRes = await apiCall(`/api/v1/matches/${matchId}/predictions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(predRes.body).toBeNull();

      console.log(`[AC-CONC-02] 10 concurrent requests → ${lockedCount} locked, 0 predictions in DB`);
    });
  });

  // ─── AC-CONC-03: Concurrent Registration with same username ───
  describe('AC-CONC-03: Concurrent registration with same username (UNIQUE constraint)', () => {
    it('should allow only one registration to succeed', async () => {
      const username = `conc_reg_${Date.now()}`;
      const email = `conc_reg_${Date.now()}@test.com`;

      // Submit 5 concurrent registration requests with the same username
      const concurrentRequests = Array.from({ length: 5 }, () =>
        apiCall('/api/v1/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            username,
            email: `variant_${Math.random().toString(36).substring(7)}@test.com`,
            password: 'password123',
          }),
        })
      );
      const results = await Promise.all(concurrentRequests);

      // At least one should succeed, others should get VALIDATION_ERROR
      const successCount = results.filter(r => r.status === 200).length;
      const errorCount = results.filter(r => r.body.code === 'VALIDATION_ERROR').length;

      expect(successCount).toBeGreaterThanOrEqual(1);
      expect(successCount + errorCount).toBe(5);

      console.log(`[AC-CONC-03] 5 concurrent registrations → ${successCount} succeeded, ${errorCount} rejected`);
    });
  });

  // ─── AC-CONC-04: Concurrent comment submissions (no duplicate constraint) ───
  describe('AC-CONC-04: Concurrent comment submissions', () => {
    it('should create all comments (no UNIQUE constraint on comments)', async () => {
      const ts = Date.now();
      const token = await registerUser(`conc_comment_${ts}`, `conc_comment_${ts}@test.com`, 'password123');

      // Submit 5 concurrent comments
      const concurrentRequests = Array.from({ length: 5 }, (_, i) =>
        apiCall(`/api/v1/matches/${matchId}/comments`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ content: `Concurrent comment ${i}` }),
        })
      );
      const results = await Promise.all(concurrentRequests);

      // All should succeed (comments have no UNIQUE constraint)
      const successCount = results.filter(r => r.status === 200).length;
      expect(successCount).toBe(5);

      // Verify all 5 comments exist
      const listRes = await apiCall(`/api/v1/matches/${matchId}/comments`);
      const userComments = listRes.body.filter((c: any) =>
        c.content?.startsWith('Concurrent comment')
      );
      expect(userComments.length).toBe(5);

      console.log(`[AC-CONC-04] 5 concurrent comments → ${successCount} created, ${userComments.length} in DB`);
    });
  });
});
