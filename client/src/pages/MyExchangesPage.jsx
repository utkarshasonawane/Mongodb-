import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, X, MessageSquare, Calendar, Star, CheckCircle2, Ban } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function MyExchangesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'active';

  const [tab, setTab] = useState(initialTab);
  const [exchanges, setExchanges] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setTab(t);
  }, [searchParams]);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [exRes, recRes, sentRes] = await Promise.all([
        api.get('/exchanges'),
        api.get('/exchanges/requests/received'),
        api.get('/exchanges/requests/sent'),
      ]);
      setExchanges(exRes.data.exchanges || []);
      setReceived(recRes.data.requests || []);
      setSent(sentRes.data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleRequestAction = async (id, action) => {
    try {
      setError('');
      const { data } = await api.put(`/exchanges/requests/${id}/${action}`);
      setFeedback(data.message);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCompleteExchange = async (exchangeId) => {
    try {
      setError('');
      const { data } = await api.put(`/exchanges/${exchangeId}/complete`);
      setFeedback(data.message);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const switchTab = (next) => {
    setTab(next);
    setSearchParams({ tab: next });
  };

  return (
    <DashboardLayout
      title="My Exchanges & Requests"
      subtitle="Accept incoming requests, collaborate in active exchanges, and celebrate completed goals"
    >
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'active' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => switchTab('active')}
        >
          My Exchanges ({exchanges.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'requests' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => switchTab('requests')}
        >
          Received Requests ({received.filter((r) => r.status === 'Pending').length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'sent' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => switchTab('sent')}
        >
          Sent Requests ({sent.length})
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : tab === 'active' ? (
        exchanges.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>No exchanges started yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Find a mutual match or accept an incoming request to start exchanging skills!
            </p>
            <Link to="/matches" className="btn btn-primary btn-sm">Find Skill Matches</Link>
          </div>
        ) : (
          <div className="grid-2">
            {exchanges.map((ex) => {
              const partner = ex.participants.find((p) => String(p._id) !== String(user?._id));
              const mySkill = ex.skills?.find((s) => String(s.user) === String(user?._id));
              return (
                <div key={ex._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <Avatar src={partner?.profileImage} name={partner?.name} size={50} />
                      <div>
                        <Link to={`/users/${partner?._id}`} style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--deep-burgundy)' }}>
                          {partner?.name}
                        </Link>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{partner?.location}</div>
                      </div>
                    </div>
                    <span className={`badge ${ex.status === 'Completed' ? 'badge-success' : 'badge-butter'}`}>
                      {ex.status}
                    </span>
                  </div>

                  <div className="card-cream" style={{ padding: '0.9rem', borderRadius: '12px', marginBottom: '1rem', fontSize: '0.88rem' }}>
                    <div><strong>You Teach:</strong> {mySkill?.teaching}</div>
                    <div><strong>You Learn:</strong> {mySkill?.learning}</div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <Link to={`/messages?exchange=${ex._id}`} className="btn btn-primary btn-sm">
                      <MessageSquare size={14} /> Chat
                    </Link>
                    {ex.status === 'Active' && (
                      <>
                        <Link to={`/sessions?exchange=${ex._id}`} className="btn btn-secondary btn-sm">
                          <Calendar size={14} /> Schedule
                        </Link>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleCompleteExchange(ex._id)}
                        >
                          <CheckCircle2 size={14} /> Mark Completed
                        </button>
                      </>
                    )}
                    {ex.status === 'Completed' && !ex.hasReviewed && (
                      <Link to={`/reviews?exchange=${ex._id}`} className="btn btn-secondary btn-sm">
                        <Star size={14} /> Leave Review
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : tab === 'requests' ? (
        received.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ fontSize: '1.6rem' }}>No received requests yet</h3>
          </div>
        ) : (
          <div className="grid-2">
            {received.map((req) => (
              <div key={req._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Avatar src={req.sender?.profileImage} name={req.sender?.name} size={46} />
                    <div>
                      <Link to={`/users/${req.sender?._id}`} style={{ fontWeight: 700 }}>{req.sender?.name}</Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{req.sender?.location}</div>
                    </div>
                  </div>
                  <span className={`badge ${req.status === 'Pending' ? 'badge-warning' : req.status === 'Accepted' ? 'badge-success' : 'badge-beige'}`}>
                    {req.status}
                  </span>
                </div>

                <div className="card-cream" style={{ padding: '0.85rem', borderRadius: '12px', marginBottom: '0.85rem', fontSize: '0.86rem' }}>
                  <div><strong>They Offer:</strong> {req.skillOffered}</div>
                  <div><strong>They Request from You:</strong> {req.skillRequested}</div>
                  {req.message && <p style={{ marginTop: '0.45rem', color: 'var(--text-muted)' }}>&ldquo;{req.message}&rdquo;</p>}
                </div>

                {req.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => handleRequestAction(req._id, 'accept')}
                    >
                      <Check size={15} /> Accept
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => handleRequestAction(req._id, 'reject')}
                    >
                      <X size={15} /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : sent.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>No sent requests yet</h3>
          <Link to="/matches" className="btn btn-primary btn-sm">Explore Matches</Link>
        </div>
      ) : (
        <div className="grid-2">
          {sent.map((req) => (
            <div key={req._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Avatar src={req.receiver?.profileImage} name={req.receiver?.name} size={46} />
                  <div>
                    <Link to={`/users/${req.receiver?._id}`} style={{ fontWeight: 700 }}>{req.receiver?.name}</Link>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{req.receiver?.location}</div>
                  </div>
                </div>
                <span className={`badge ${req.status === 'Pending' ? 'badge-warning' : req.status === 'Accepted' ? 'badge-success' : 'badge-beige'}`}>
                  {req.status}
                </span>
              </div>

              <div className="card-cream" style={{ padding: '0.85rem', borderRadius: '12px', marginBottom: '0.85rem', fontSize: '0.86rem' }}>
                <div><strong>You Offered:</strong> {req.skillOffered}</div>
                <div><strong>You Requested:</strong> {req.skillRequested}</div>
              </div>

              {req.status === 'Pending' && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleRequestAction(req._id, 'cancel')}
                >
                  <Ban size={14} /> Cancel Pending Request
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
