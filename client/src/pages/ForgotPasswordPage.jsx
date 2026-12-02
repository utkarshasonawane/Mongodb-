import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound, CheckCircle2 } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') || '';

  const [email, setEmail] = useState('');
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(initialToken ? 'reset' : 'request');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
      if (data.devResetToken) {
        setToken(data.devResetToken);
        setMessage(`${data.message} (Development Reset Token: ${data.devResetToken})`);
      }
      setStep('reset');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const { data } = await api.post('/auth/reset-password', { token, password, confirmPassword });
      setMessage(data.message);
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 480 }}>
          <div className="card" style={{ padding: '2.25rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <span className="badge badge-butter" style={{ marginBottom: '0.5rem' }}>Account Recovery</span>
              <h1 style={{ fontSize: '2.2rem' }}>Reset Password</h1>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}

            {step === 'request' && (
              <form onSubmit={handleRequestReset}>
                <div className="form-group">
                  <label className="form-label">Registered Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                  <KeyRound size={16} /> {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            )}

            {step === 'reset' && (
              <form onSubmit={handleResetPassword}>
                <div className="form-group">
                  <label className="form-label">Reset Token</label>
                  <input
                    className="form-control"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste reset token"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                  {loading ? 'Updating...' : 'Set New Password'}
                </button>
              </form>
            )}

            {step === 'done' && (
              <div style={{ textAlign: 'center' }}>
                <CheckCircle2 size={42} color="#1f5d38" style={{ margin: '0 auto 1rem' }} />
                <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                  Proceed to Login
                </Link>
              </div>
            )}

            <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.88rem' }}>
              <Link to="/login" style={{ color: 'var(--burgundy)', fontWeight: 600 }}>
                Back to Login
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
