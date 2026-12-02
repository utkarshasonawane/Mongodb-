import { useEffect, useState, useCallback } from 'react';
import { Users, BookOpen, Repeat, CheckCircle2, AlertTriangle, Trash2, Plus, Shield } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { SKILL_CATEGORIES } from '../utils/constants';

function BarChartCard({ title, data = [], color = '#6B1D2A' }) {
  const max = Math.max(1, ...data.map((d) => d.value || d.requests || 0));
  return (
    <div className="card">
      <h3 style={{ fontSize: '1.45rem', marginBottom: '1rem' }}>{title}</h3>
      {data.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No analytics data yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {data.map((item) => {
            const val = item.value ?? item.requests ?? 0;
            const pct = Math.round((val / max) * 100);
            return (
              <div key={item.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.2rem' }}>
                  <span style={{ fontWeight: 600 }}>{item.label}</span>
                  <span style={{ color: 'var(--burgundy)', fontWeight: 700 }}>{val}</span>
                </div>
                <div style={{ height: 10, backgroundColor: 'var(--warm-cream)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: 99 }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('analytics');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState({ name: '', category: SKILL_CATEGORIES[0], description: '' });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadAdminData = useCallback(async () => {
    try {
      setLoading(true);
      const [dashRes, usersRes, skillsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/skills'),
      ]);
      setDashboard(dashRes.data);
      setUsers(usersRes.data.users || []);
      setSkills(skillsRes.data.skills || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const toggleSuspend = async (u) => {
    try {
      await api.put(`/admin/users/${u._id}/status`, { isSuspended: !u.isSuspended });
      setFeedback(`Updated status for ${u.name}.`);
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await api.post('/skills', newSkill);
      setNewSkill({ name: '', category: SKILL_CATEGORIES[0], description: '' });
      setFeedback('Skill added to catalog.');
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await api.delete(`/skills/${id}`);
      setFeedback('Skill deleted.');
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResolveReport = async (userId, reportId, status) => {
    try {
      await api.put(`/admin/reports/${userId}/${reportId}`, { status });
      setFeedback(`Report ${status.toLowerCase()}.`);
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleModerateReview = async (reviewId, isFlagged) => {
    try {
      await api.put(`/admin/reviews/${reviewId}/moderate`, { isFlagged });
      setFeedback('Review moderation updated.');
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/admin/reviews/${reviewId}`);
      setFeedback('Review deleted.');
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const summary = dashboard?.summary || {};
  const charts = dashboard?.charts || {};

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Platform analytics, user management, skill categories, and community moderation"
    >
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* KPI Cards */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Registered Users', value: summary.totalUsers || 0, icon: Users },
          { label: 'Total Skills', value: summary.totalSkills || 0, icon: BookOpen },
          { label: 'Total Exchange Requests', value: summary.totalRequests || 0, icon: Repeat },
          { label: 'Active Exchanges', value: summary.activeExchanges || 0, icon: Shield },
          { label: 'Completed Exchanges', value: summary.completedExchanges || 0, icon: CheckCircle2 },
          { label: 'Reported Users', value: summary.reportedUsersCount || 0, icon: AlertTriangle },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>{kpi.label.toUpperCase()}</div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem', fontWeight: 700 }}>{kpi.value}</div>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'var(--butter-yellow)', color: 'var(--deep-burgundy)', display: 'grid', placeItems: 'center' }}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {[
          { id: 'analytics', label: 'Platform Analytics' },
          { id: 'users', label: `User Management (${users.length})` },
          { id: 'skills', label: `Skills & Categories (${skills.length})` },
          { id: 'moderation', label: 'Reports & Review Moderation' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : tab === 'analytics' ? (
        <div className="grid-2">
          <BarChartCard title="User Registration Trends" data={charts.userRegistrationTrends} color="#6B1D2A" />
          <BarChartCard title="Most Popular Skills" data={charts.mostPopularSkills} color="#490D1B" />
          <BarChartCard title="Exchanges Breakdown" data={charts.successfulExchanges} color="#C77B83" />
          <BarChartCard title="Monthly Platform Activity (Requests)" data={charts.monthlyPlatformActivity} color="#6B1D2A" />
        </div>
      ) : tab === 'users' ? (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--soft-beige)', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Email</th>
                <th style={{ padding: '0.75rem' }}>Location</th>
                <th style={{ padding: '0.75rem' }}>Role</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '0.75rem' }}>{u.email}</td>
                  <td style={{ padding: '0.75rem' }}>{u.location || '—'}</td>
                  <td style={{ padding: '0.75rem' }}><span className="badge badge-butter">{u.role}</span></td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className={`badge ${u.isSuspended ? 'badge-warning' : 'badge-success'}`}>
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        className={`btn btn-sm ${u.isSuspended ? 'btn-secondary' : 'btn-ghost'}`}
                        onClick={() => toggleSuspend(u)}
                      >
                        {u.isSuspended ? 'Restore' : 'Suspend'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'skills' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <h3 style={{ fontSize: '1.45rem', marginBottom: '0.9rem' }}>Add New Skill</h3>
            <form onSubmit={handleAddSkill} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.8rem', alignItems: 'end' }}>
              <input
                className="form-control"
                placeholder="Skill name"
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                required
              />
              <select
                className="form-control"
                value={newSkill.category}
                onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                className="form-control"
                placeholder="Short description"
                value={newSkill.description}
                onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
                required
              />
              <button type="submit" className="btn btn-primary">
                <Plus size={15} /> Add Skill
              </button>
            </form>
          </div>

          <div className="grid-3">
            {skills.map((s) => (
              <div key={s._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem' }}>
                <div>
                  <span className="badge badge-butter" style={{ marginBottom: '0.35rem' }}>{s.category}</span>
                  <div style={{ fontWeight: 700 }}>{s.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Popularity: {s.popularity}</div>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDeleteSkill(s._id)} title="Delete skill">
                  <Trash2 size={14} color="#9e2a3b" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: '1.45rem', marginBottom: '1rem' }}>Reported Users</h3>
            {(dashboard?.reportedUsers || []).length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No user reports submitted.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {dashboard.reportedUsers.map((ru) =>
                  ru.reports.map((rep) => (
                    <div key={rep._id} className="card-cream" style={{ padding: '0.9rem', borderRadius: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{ru.name}</strong>
                        <span className="badge badge-warning">{rep.status}</span>
                      </div>
                      <p style={{ fontSize: '0.85rem', margin: '0.35rem 0' }}>{rep.reason}</p>
                      {rep.status === 'Open' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => handleResolveReport(ru._id, rep._id, 'Resolved')}>
                            Resolve
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleResolveReport(ru._id, rep._id, 'Dismissed')}>
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.45rem', marginBottom: '1rem' }}>Review Moderation</h3>
            {(dashboard?.recentReviews || []).length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No reviews yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {dashboard.recentReviews.map((rev) => (
                  <div key={rev._id} className="card-cream" style={{ padding: '0.9rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{rev.reviewer?.name} → {rev.reviewedUser?.name} ({rev.rating}★)</strong>
                      <span className={`badge ${rev.isFlagged ? 'badge-warning' : 'badge-success'}`}>
                        {rev.isFlagged ? 'Flagged' : 'Visible'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.84rem', margin: '0.35rem 0' }}>{rev.comment}</p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleModerateReview(rev._id, !rev.isFlagged)}
                      >
                        {rev.isFlagged ? 'Approve' : 'Flag'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleDeleteReview(rev._id)}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
