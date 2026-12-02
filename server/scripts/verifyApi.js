/**
 * End-to-end API verification script for SkillBloom.
 * Tests auth, profile, skills, matching, exchange lifecycle, messages, sessions, reviews, and admin RBAC.
 */
const http = require('http');
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('../seeders/seedData');
const { server } = require('../server');

const assert = (cond, msg) => {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
};

const request = (port, method, path, body = null, token = null) =>
  new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, data: raw });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });

async function runTests() {
  await connectDB();
  await seedDatabase({ force: true });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  console.log(`Verification server listening on port ${port}`);

  try {
    // 1. Health & Public home stats
    const health = await request(port, 'GET', '/api/health');
    assert(health.status === 200 && health.data.status === 'ok', 'Health check failed');

    const home = await request(port, 'GET', '/api/users/stats/public');
    assert(home.status === 200 && home.data.stats.registeredMembers >= 8, 'Public home stats failed');
    assert(home.data.popularSkills.length >= 10, 'Popular skills missing');

    // 2. Register new user & update profile
    const reg = await request(port, 'POST', '/api/auth/register', {
      name: 'Neha Verma',
      email: 'neha@skillbloom.app',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      location: 'Mumbai, India',
    });
    assert(reg.status === 201 && reg.data.token, 'User registration failed');
    const nehaToken = reg.data.token;

    // 3. Forgot password + Reset password
    const forgot = await request(port, 'POST', '/api/auth/forgot-password', { email: 'neha@skillbloom.app' });
    assert(forgot.status === 200 && forgot.data.devResetToken, 'Forgot password failed');

    const reset = await request(port, 'POST', '/api/auth/reset-password', {
      token: forgot.data.devResetToken,
      password: 'NewPassword123!',
      confirmPassword: 'NewPassword123!',
    });
    assert(reset.status === 200, 'Reset password failed');

    // 4. Login with new password
    const nehaLogin = await request(port, 'POST', '/api/auth/login', {
      email: 'neha@skillbloom.app',
      password: 'NewPassword123!',
    });
    assert(nehaLogin.status === 200 && nehaLogin.data.token, 'Login after password reset failed');

    // 5. Update Neha profile so she mutually matches Aarav (she teaches Graphic Design, wants Python)
    const prof = await request(
      port,
      'PUT',
      '/api/users/profile',
      {
        bio: 'Visual designer excited to learn Python scripting.',
        profession: 'Brand Designer',
        education: 'B.Des',
        skillsToTeach: [
          {
            skillName: 'Graphic Design',
            category: 'Graphic Design',
            experienceLevel: 'Advanced',
            description: 'Editorial typography and branding',
            availability: 'Weekends',
          },
        ],
        skillsToLearn: [
          {
            skillName: 'Python Programming',
            category: 'Programming',
            preferredLevel: 'Beginner',
            learningGoals: 'Build automation scripts',
          },
        ],
      },
      nehaLogin.data.token
    );
    assert(prof.status === 200 && prof.data.user.profileCompletion > 50, 'Profile update failed');

    // 6. Skills & Categories
    const cats = await request(port, 'GET', '/api/skills/categories');
    assert(cats.status === 200 && cats.data.categories.length >= 12, 'Categories count mismatch');

    const skills = await request(port, 'GET', '/api/skills?search=Python');
    assert(skills.status === 200 && skills.data.skills.length >= 1, 'Skill search failed');

    // 7. Intelligent Matching
    const matches = await request(port, 'GET', '/api/matches', null, nehaLogin.data.token);
    assert(matches.status === 200 && matches.data.matches.length >= 1, 'No matches returned');
    const aaravMatch = matches.data.matches.find((m) => m.user.email === 'aarav@skillbloom.app');
    assert(aaravMatch && aaravMatch.matchType === 'mutual' && aaravMatch.matchScore >= 70, 'Mutual match with Aarav not detected');

    // 8. Exchange Request Lifecycle + Duplicate Prevention + Transaction Accept
    const sendReq = await request(
      port,
      'POST',
      '/api/exchanges/requests',
      {
        receiverId: aaravMatch.user._id,
        skillOffered: 'Graphic Design',
        skillRequested: 'Python Programming',
        message: 'Let us trade skills!',
      },
      nehaLogin.data.token
    );
    assert(sendReq.status === 201, 'Send exchange request failed');
    const reqId = sendReq.data.request._id;

    // Duplicate check
    const dupReq = await request(
      port,
      'POST',
      '/api/exchanges/requests',
      {
        receiverId: aaravMatch.user._id,
        skillOffered: 'Graphic Design',
        skillRequested: 'Python Programming',
      },
      nehaLogin.data.token
    );
    assert(dupReq.status === 409, 'Duplicate pending request should return 409');

    // Login as Aarav and accept
    const aaravLogin = await request(port, 'POST', '/api/auth/login', {
      email: 'aarav@skillbloom.app',
      password: 'Password123!',
    });
    const aaravToken = aaravLogin.data.token;

    const accept = await request(port, 'PUT', `/api/exchanges/requests/${reqId}/accept`, {}, aaravToken);
    assert(accept.status === 200 && accept.data.exchange._id, 'Accept request failed');
    const exchangeId = accept.data.exchange._id;

    // 9. Messaging (allowed only for exchange participants)
    const msg = await request(
      port,
      'POST',
      '/api/messages',
      { exchangeId, message: 'Hello Aarav, glad we matched!' },
      nehaLogin.data.token
    );
    assert(msg.status === 201, 'Send message failed');

    const msgList = await request(port, 'GET', `/api/messages/${exchangeId}`, null, aaravToken);
    assert(msgList.status === 200 && msgList.data.messages.length === 1, 'Get messages failed');

    // 10. Session Scheduling
    const sess = await request(
      port,
      'POST',
      '/api/sessions',
      {
        exchangeId,
        title: 'Python & Typography Session 1',
        date: '2026-12-15',
        startTime: '06:00 PM',
        duration: 60,
      },
      nehaLogin.data.token
    );
    assert(sess.status === 201, 'Create session failed');

    // 11. Complete Exchange & Submit Review + Duplicate Review Prevention
    const complete = await request(port, 'PUT', `/api/exchanges/${exchangeId}/complete`, {}, aaravToken);
    assert(complete.status === 200 && complete.data.exchange.status === 'Completed', 'Complete exchange failed');

    const rev = await request(
      port,
      'POST',
      '/api/reviews',
      { exchangeId, rating: 5, comment: 'Aarav is a phenomenal Python mentor!' },
      nehaLogin.data.token
    );
    assert(rev.status === 201, 'Submit review failed');

    const dupRev = await request(
      port,
      'POST',
      '/api/reviews',
      { exchangeId, rating: 4, comment: 'Duplicate check' },
      nehaLogin.data.token
    );
    assert(dupRev.status === 409, 'Duplicate review should return 409');

    // 12. Admin RBAC & Analytics
    const nonAdminDash = await request(port, 'GET', '/api/admin/dashboard', null, nehaLogin.data.token);
    assert(nonAdminDash.status === 403, 'Non-admin should get 403 on admin dashboard');

    const adminLogin = await request(port, 'POST', '/api/auth/login', {
      email: 'admin@skillbloom.app',
      password: 'AdminPassword123!',
    });
    const adminDash = await request(port, 'GET', '/api/admin/dashboard', null, adminLogin.data.token);
    assert(adminDash.status === 200 && adminDash.data.summary.totalUsers >= 9, 'Admin dashboard analytics failed');

    // 13. Contact Us
    const contact = await request(port, 'POST', '/api/contact', {
      name: 'Neha Verma',
      email: 'neha@skillbloom.app',
      subject: 'Feedback',
      message: 'Love the Butter Yellow & Burgundy UI!',
    });
    assert(contact.status === 201, 'Contact submission failed');

    console.log('ALL 13 END-TO-END API VERIFICATION SUITES PASSED!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }
}

runTests().catch((err) => {
  console.error('API verification failed:', err);
  process.exit(1);
});
