import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Upload } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const payload = new FormData();
      payload.append('name', form.name);
      payload.append('email', form.email);
      payload.append('password', form.password);
      payload.append('confirmPassword', form.confirmPassword);
      payload.append('location', form.location);
      if (imageFile) {
        payload.append('profileImage', imageFile);
      }

      await register(payload);
      // Section 5: After registration, redirect the user to profile setup.
      navigate('/profile?setup=true', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 540 }}>
          <div className="card" style={{ padding: '2.25rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <span className="badge badge-butter" style={{ marginBottom: '0.5rem' }}>Free Forever</span>
              <h1 style={{ fontSize: '2.3rem' }}>Join SkillBloom</h1>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Create your account, then set up the skills you can teach and want to learn.
              </p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Priya Sharma"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="priya@example.com"
                  required
                />
              </div>

              <div className="grid-2" style={{ gap: '0.9rem' }}>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    minLength={6}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Location (City, Country)</label>
                <input
                  className="form-control"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Pune, India"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Profile Picture (Optional)</label>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.7rem 0.95rem',
                    border: '1.5px dashed var(--soft-beige)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    backgroundColor: 'var(--warm-cream)',
                    fontSize: '0.88rem',
                  }}
                >
                  <Upload size={16} color="#6B1D2A" />
                  <span>{imageFile ? imageFile.name : 'Choose an image (JPEG, PNG, WEBP)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.4rem' }} disabled={loading}>
                <UserPlus size={16} /> {loading ? 'Creating account...' : 'Create Account & Continue'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--burgundy)', fontWeight: 700 }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
