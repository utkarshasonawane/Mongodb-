import { useState } from 'react';
import { Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import api from '../services/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setStatus({ type: '', text: '' });
      const { data } = await api.post('/contact', form);
      setStatus({ type: 'success', text: data.message });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 980 }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="badge badge-butter" style={{ marginBottom: '0.5rem' }}>Get in Touch</span>
            <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3rem)', marginBottom: '0.6rem' }}>Contact SkillBloom</h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Questions about partnerships, community guidelines, or technical support? Write to us anytime.
            </p>
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card card-burgundy" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.9rem', marginBottom: '0.5rem' }}>We&apos;d Love to Hear From You</h2>
                <p style={{ color: 'rgba(255,248,220,0.82)', fontSize: '0.94rem' }}>
                  Every note goes straight to our community team and is archived securely in MongoDB.
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.94rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Mail size={18} color="#F5E9A6" /> <span>hello@skillbloom.app</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <MapPin size={18} color="#F5E9A6" /> <span>Mumbai &amp; Remote Global Community</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <MessageCircle size={18} color="#F5E9A6" /> <span>Average response time: under 24 hours</span>
                </div>
              </div>
            </div>

            <div className="card">
              {status.text && (
                <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                  {status.text}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    className="form-control"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea
                    className="form-control"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                  <Send size={16} /> {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
