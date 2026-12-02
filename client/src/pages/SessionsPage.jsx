import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Calendar, Clock, Video, Plus, CheckCircle2, X, Edit2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function SessionsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const defaultExchange = searchParams.get('exchange') || '';

  const [sessions, setSessions] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(Boolean(defaultExchange));
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    exchangeId: defaultExchange,
    title: '',
    date: '',
    startTime: '18:00',
    duration: 60,
    meetingLink: '',
    notes: '',
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [sessRes, exRes] = await Promise.all([api.get('/sessions'), api.get('/exchanges')]);
      setSessions(sessRes.data.sessions || []);
      const activeList = (exRes.data.exchanges || []).filter((e) => e.status === 'Active');
      setExchanges(activeList);
      if (!form.exchangeId && activeList.length > 0) {
        setForm((prev) => ({ ...prev, exchangeId: activeList[0]._id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (editingId) {
        await api.put(`/sessions/${editingId}`, form);
        setFeedback('Session updated successfully.');
      } else {
        await api.post('/sessions', form);
        setFeedback('Session scheduled successfully!');
      }
      setShowModal(false);
      setEditingId(null);
      setForm({
        exchangeId: exchanges[0]?._id || '',
        title: '',
        date: '',
        startTime: '18:00',
        duration: 60,
        meetingLink: '',
        notes: '',
      });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.put(`/sessions/${id}`, { status: nextStatus });
      setFeedback(`Session marked as ${nextStatus}.`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const openEdit = (s) => {
    setEditingId(s._id);
    setForm({
      exchangeId: s.exchange?._id || s.exchange,
      title: s.title,
      date: s.date ? new Date(s.date).toISOString().split('T')[0] : '',
      startTime: s.startTime,
      duration: s.duration,
      meetingLink: s.meetingLink || '',
      notes: s.notes || '',
    });
    setShowModal(true);
  };

  const filtered = statusFilter === 'All' ? sessions : sessions.filter((s) => s.status === statusFilter);

  return (
    <DashboardLayout
      title="Session Scheduling"
      subtitle="Plan, update, and track your live 1-to-1 skill exchange workshops"
    >
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['All', 'Scheduled', 'Completed', 'Cancelled'].map((s) => (
            <button
              key={s}
              type="button"
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setEditingId(null);
            setShowModal(true);
          }}
          disabled={exchanges.length === 0}
        >
          <Plus size={15} /> Schedule New Session
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Calendar size={34} color="#6B1D2A" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>No sessions here yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            {exchanges.length === 0
              ? 'Accept a skill exchange request first to schedule sessions.'
              : 'Click "Schedule New Session" to set a date and meeting link.'}
          </p>
          {exchanges.length === 0 && <Link to="/matches" className="btn btn-primary btn-sm">Find Matches</Link>}
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((s) => {
            const partner = s.participants?.find((p) => String(p._id) !== String(user?._id));
            return (
              <div key={s._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.8rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.45rem' }}>{s.title}</h3>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      With <strong>{partner?.name || 'Partner'}</strong>
                    </div>
                  </div>
                  <span className={`badge ${s.status === 'Scheduled' ? 'badge-butter' : s.status === 'Completed' ? 'badge-success' : 'badge-beige'}`}>
                    {s.status}
                  </span>
                </div>

                <div className="card-cream" style={{ padding: '0.85rem', borderRadius: '12px', marginBottom: '0.9rem', fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Calendar size={14} color="#6B1D2A" /> {new Date(s.date).toLocaleDateString()}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Clock size={14} color="#6B1D2A" /> {s.startTime} ({s.duration} mins)
                  </div>
                  {s.notes && <div style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>{s.notes}</div>}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {s.meetingLink && s.status === 'Scheduled' && (
                    <a href={s.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                      <Video size={14} /> Join Meeting
                    </a>
                  )}
                  {s.status === 'Scheduled' && (
                    <>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>
                        <Edit2 size={13} /> Edit
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleStatusChange(s._id, 'Completed')}>
                        <CheckCircle2 size={14} /> Complete
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleStatusChange(s._id, 'Cancelled')}>
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.6rem' }}>{editingId ? 'Update Session' : 'Schedule Skill Session'}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {!editingId && (
                <div className="form-group">
                  <label className="form-label">Active Exchange</label>
                  <select
                    className="form-control"
                    value={form.exchangeId}
                    onChange={(e) => setForm({ ...form, exchangeId: e.target.value })}
                    required
                  >
                    {exchanges.map((ex) => {
                      const partner = ex.participants.find((p) => String(p._id) !== String(user?._id));
                      return (
                        <option key={ex._id} value={ex._id}>
                          Exchange with {partner?.name}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Session Title</label>
                <input
                  className="form-control"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Figma Components & Python Basics"
                  required
                />
              </div>

              <div className="grid-3" style={{ gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input
                    className="form-control"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    placeholder="e.g. 06:00 PM"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (mins)</label>
                  <input
                    type="number"
                    min={15}
                    max={480}
                    className="form-control"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Meeting Link (auto-generated if blank)</label>
                <input
                  className="form-control"
                  value={form.meetingLink}
                  onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                  placeholder="https://meet.jit.si/..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Agenda &amp; Prep Notes</label>
                <textarea
                  className="form-control"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Topics to cover, files to prepare..."
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {editingId ? 'Save Changes' : 'Create Session'}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
