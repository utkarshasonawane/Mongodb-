import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Sparkles } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail, loginPassword) => {
    try {
      setLoading(true);
      setError('');
      const loggedInUser = await login(loginEmail, loginPassword);
      navigate(loggedInUser.role === 'admin' ? '/admin' : redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <PublicLayout>
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 480 }}>
          <div className="card" style={{ padding: '2.25rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <span className="badge badge-butter" style={{ marginBottom: '0.5rem' }}>Welcome Back</span>
              <h1 style={{ fontSize: '2.3rem' }}>Sign In to SkillBloom</h1>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Continue your skill exchanges, chats, and sessions.
              </p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Password</label>
                  <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--burgundy)', fontWeight: 600 }}>
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
                <LogIn size={16} /> {loading ? 'Signing in...' : 'Login'}
              </button>
            </form>

            {/* Helpful one-click demo access for evaluation */}
            <div
              style={{
                marginTop: '1.5rem',
                padding: '1rem',
                borderRadius: '14px',
                backgroundColor: 'var(--warm-cream)',
                border: '1px solid var(--soft-beige)',
              }}
            >
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--deep-burgundy)', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Sparkles size={14} /> Quick Demo Accounts
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => performLogin('aarav@skillbloom.app', 'Password123!')}
                  disabled={loading}
                >
                  Demo Member
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => performLogin('admin@skillbloom.app', 'AdminPassword123!')}
                  disabled={loading}
                >
                  Demo Admin
                </button>
              </div>
            </div>

            <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              New to SkillBloom?{' '}
              <Link to="/register" style={{ color: 'var(--burgundy)', fontWeight: 700 }}>
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
