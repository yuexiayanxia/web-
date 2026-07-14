import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ensureServer, stopServer, apiCall, registerUser, loginUser } from './setup';

describe('Service / Business Rule Tests', () => {
  let userToken: string;
  let adminToken: string;
  let otherUserToken: string;
  let tournamentId: number;
  let matchId: number;
  let teamId: number;
  let commentId: number;

  beforeAll(async () => {
    await ensureServer();
    adminToken = await loginUser('admin@worldcup.com', 'admin123456');
    userToken = await registerUser('svc_user_' + Date.now(), `svc_user_${Date.now()}@test.com`, 'password123');
    otherUserToken = await registerUser('svc_other_' + Date.now(), `svc_other_${Date.now()}@test.com`, 'password123');

    // Get a tournament with data (skip 2026 which has no matches)
    const tourRes = await apiCall('/api/v1/tournaments');
    const tourData = tourRes.body.find((t: any) => t.status === 'completed') || tourRes.body[0];
    tournamentId = tourData.id;
    const matchRes = await apiCall(`/api/v1/tournaments/${tournamentId}/matches`);
    matchId = matchRes.body[0].id;
    const teamRes = await apiCall(`/api/v1/tournaments/${tournamentId}/teams`);
    teamId = teamRes.body[0].id;
  });

  afterAll(async () => {
    await stopServer();
  });

  // ─── Auth Service Business Rules ───
  describe('AuthService - Registration Rules', () => {
    it('BR-AUTH-01: should reject duplicate username', async () => {
      const ts = Date.now();
      await registerUser(`dup_user_${ts}`, `dup_${ts}@test.com`, 'password123');
      const res = await apiCall('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username: `dup_user_${ts}`,
          email: `different_${ts}@test.com`,
          password: 'password123',
        }),
      });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(res.body.message).toContain('已存在');
    });

    it('BR-AUTH-02: should reject duplicate email', async () => {
      const ts = Date.now();
      await registerUser(`dup_email_user_${ts}`, `dup_email_${ts}@test.com`, 'password123');
      const res = await apiCall('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username: `different_user_${ts}`,
          email: `dup_email_${ts}@test.com`,
          password: 'password123',
        }),
      });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('AuthService - Login Rules', () => {
    it('BR-AUTH-03: should reject wrong password', async () => {
      const res = await apiCall('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'admin@worldcup.com', password: 'completely_wrong' }),
      });
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('UNAUTHORIZED');
    });

    it('BR-AUTH-04: should reject non-existent user', async () => {
      const res = await apiCall('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'nobody@nowhere.com', password: 'password123' }),
      });
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('UNAUTHORIZED');
    });

    it('BR-AUTH-05: should return correct user role in token', async () => {
      const res = await apiCall('/api/v1/auth/me', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      expect(res.body.role).toBe('admin');
    });
  });

  // ─── Prediction Service Business Rules ───
  describe('PredictionService - Locking Rules', () => {
    it('BR-PRED-01: should reject prediction on completed match', async () => {
      // All seeded matches are completed
      const res = await apiCall(`/api/v1/matches/${matchId}/predictions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: JSON.stringify({ homeScore: 2, awayScore: 1 }),
      });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('PREDICTION_LOCKED');
      expect(res.body.message).toBeDefined();
    });

    it('BR-PRED-02: should reject delete on completed match', async () => {
      const res = await apiCall(`/api/v1/matches/${matchId}/predictions`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('PREDICTION_LOCKED');
    });

    it('BR-PRED-03: should reject prediction on non-existent match', async () => {
      const res = await apiCall('/api/v1/matches/99999/predictions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: JSON.stringify({ homeScore: 2, awayScore: 1 }),
      });
      expect(res.status).toBe(404);
      expect(res.body.code).toBe('NOT_FOUND');
    });
  });

  // ─── Comment Service Business Rules ───
  describe('CommentService - Ownership Rules', () => {
    it('BR-COMMENT-01: should allow user to create comment', async () => {
      const res = await apiCall(`/api/v1/matches/${matchId}/comments`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: JSON.stringify({ content: 'Service test comment' }),
      });
      expect(res.status).toBe(200);
      expect(res.body.id).toBeDefined();
      commentId = res.body.id;
    });

    it('BR-COMMENT-02: should reject non-owner from deleting comment', async () => {
      const res = await apiCall(`/api/v1/comments/${commentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${otherUserToken}` },
      });
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('FORBIDDEN');
    });

    it('BR-COMMENT-03: should allow owner to delete comment', async () => {
      const res = await apiCall(`/api/v1/comments/${commentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('BR-COMMENT-04: should support nested replies', async () => {
      // Create parent comment
      const parentRes = await apiCall(`/api/v1/matches/${matchId}/comments`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: JSON.stringify({ content: 'Parent comment' }),
      });
      const parentId = parentRes.body.id;

      // Create reply
      const replyRes = await apiCall(`/api/v1/matches/${matchId}/comments`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: JSON.stringify({ content: 'Reply comment', parentId }),
      });
      expect(replyRes.status).toBe(200);
      expect(replyRes.body.parentId).toBe(parentId);

      // Verify tree structure
      const listRes = await apiCall(`/api/v1/matches/${matchId}/comments`);
      const parent = listRes.body.find((c: any) => c.id === parentId);
      expect(parent).toBeDefined();
      expect(parent.replies).toBeDefined();
      expect(parent.replies.length).toBeGreaterThan(0);
    });
  });

  // ─── Favorite Service Business Rules ───
  describe('FavoriteService - Idempotency Rules', () => {
    it('BR-FAV-01: should favorite a match', async () => {
      const res = await apiCall(`/api/v1/matches/${matchId}/favorite`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('BR-FAV-02: should be idempotent (duplicate favorite returns success)', async () => {
      const res = await apiCall(`/api/v1/matches/${matchId}/favorite`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('BR-FAV-03: should have exactly one favorite after duplicate submissions', async () => {
      const res = await apiCall('/api/v1/favorites', {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      const favoritesForTeam = res.body.filter((m: any) => m.id === matchId);
      expect(favoritesForTeam.length).toBe(1);
    });

    it('BR-FAV-04: should unfavorite correctly', async () => {
      await apiCall(`/api/v1/matches/${matchId}/favorite`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      const res = await apiCall('/api/v1/favorites', {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      const favoritesForTeam = res.body.filter((m: any) => m.id === matchId);
      expect(favoritesForTeam.length).toBe(0);
    });
  });

  // ─── Admin Service Business Rules ───
  describe('AdminService - Permission Rules', () => {
    it('BR-ADMIN-01: should reject non-admin from recording result', async () => {
      const res = await apiCall(`/api/v1/matches/${matchId}/result`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${userToken}` },
        body: JSON.stringify({ homeScore: 3, awayScore: 0 }),
      });
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('FORBIDDEN');
    });

    it('BR-ADMIN-02: should allow admin to record result', async () => {
      const res = await apiCall(`/api/v1/matches/${matchId}/result`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ homeScore: 3, awayScore: 0 }),
      });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.match.status).toBe('completed');
      expect(res.body.match.homeScore).toBe(3);
      expect(res.body.match.awayScore).toBe(0);
    });
  });
});
