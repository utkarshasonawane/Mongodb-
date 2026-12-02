import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Repeat,
  Calendar,
  MessageSquare,
  Star,
  Inbox,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function UserDashboardPage() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        await refreshUser();
        const [matchRes, reqRes, exRes, sessRes] = await Promise.all([
          api.get('/matches'),
          api.get('/exchanges/requests/received'),
          api.get('/exchanges'),
          api.get('/sessions'),
        ]);
        setMatches((matchRes.data.matches || []).slice(0, 3));
        setReceivedRequests((reqRes.data.requests || []).filter((r) => r.status === 'Pending'));
        setExchanges(exRes.data.exchanges || []);
        setSessions((sessRes.data.sessions || []).filter((s) => s.status === 'Scheduled'));
      } catch {
        // Handled cleanly via empty states
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [refreshUser]);

  const activeExchanges = exchanges.filter((e) => e.status === 'Active');
  const recentMessages = exchanges.filter((e) => e.lastMessage).slice(0, 4);
  const completion = user?.profileCompletion || 40;

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Learner'}`}
      subtitle="Here is your personalized skill exchange hub"
    >
      {/* Top KPI + Profile Completion */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="card card-butter">
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--deep-burgundy)' }}>PROFILE COMPLETION</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 700, margin: '0.25rem 0' }}>
            {completion}%
          </div>
          <div style={{ height: 8, backgroundColor: 'rgba(73,13,27,0.12)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: `${completion}%`, height: '100%', backgroundColor: 'var(--burgundy)' }} />
          </div>
          <Link to="/profile" style={{ display: 'inline-block', marginTop: '0.6rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--burgundy)' }}>
            Update Profile →
          </Link>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ACTIVE EXCHANGES</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 700, margin: '0.25rem 0' }}>
            {activeExchanges.length}
          </div>
          <Link to="/exchanges" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--burgundy)' }}>
            Manage Exchanges →
          </Link>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>PENDING REQUESTS</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 700, margin: '0.25rem 0' }}>
            {receivedRequests.length}
          </div>
          <Link to="/exchanges?tab=requests" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--burgundy)' }}>
            Review Inbox →
          </Link>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>AVERAGE RATING</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 700, margin: '0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Star size={22} fill="#6B1D2A" color="#6B1D2A" /> {Number(user?.ratingAverage || 5).toFixed(1)}
          </div>
          <Link to="/reviews" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--burgundy)' }}>
            View Reviews ({user?.ratingCount || 0}) →
          </Link>
        </div>
      </div>

      {/* Skills Overview */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h3 style={{ fontSize: '1.45rem' }}>Skills I Teach</h3>
            <Link to="/profile" className="btn btn-ghost btn-sm">Edit</Link>
          </div>
          {user?.skillsToTeach?.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {user.skillsToTeach.map((s, i) => (
                <span key={i} className="badge badge-butter">{s.skillName} ({s.experienceLevel})</span>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              No teaching skills added yet. <Link to="/profile" style={{ color: 'var(--burgundy)', fontWeight: 600 }}>Add skills</Link>
            </p>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h3 style={{ fontSize: '1.45rem' }}>Skills I Want to Learn</h3>
            <Link to="/profile" className="btn btn-ghost btn-sm">Edit</Link>
          </div>
          {user?.skillsToLearn?.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {user.skillsToLearn.map((s, i) => (
                <span key={i} className="badge badge-rose">{s.skillName} ({s.preferredLevel})</span>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              No learning goals added yet. <Link to="/profile" style={{ color: 'var(--burgundy)', fontWeight: 600 }}>Add goals</Link>
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '3rem' }}>
          <div className="spinner" />
        </div>
      ) : (
        <div className="grid-2">
          {/* Recommended Matches */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Sparkles size={18} color="#6B1D2A" /> Recommended Matches
              </h3>
              <Link to="/matches" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                See All <ArrowRight size={13} style={{ display: 'inline' }} />
              </Link>
            </div>
            {matches.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Add teaching &amp; learning skills to unlock intelligent matches.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {matches.map((m) => (
                  <Link
                    key={m.user._id}
                    to="/matches"
                    className="card-cream"
                    style={{ padding: '0.85rem', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <Avatar src={m.user.profileImage} name={m.user.name} size={42} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{m.user.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Offers {m.suggestedRequest || m.user.skillsToTeach?.[0]?.skillName}
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-burgundy">{m.matchScore}%</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Sessions */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Calendar size={18} color="#6B1D2A" /> Upcoming Sessions
              </h3>
              <Link to="/sessions" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                Schedule <ArrowRight size={13} style={{ display: 'inline' }} />
              </Link>
            </div>
            {sessions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No upcoming sessions scheduled yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {sessions.slice(0, 3).map((s) => (
                  <div key={s._id} className="card-cream" style={{ padding: '0.85rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.93rem' }}>{s.title}</strong>
                      <span className="badge badge-butter">{s.duration} min</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {new Date(s.date).toLocaleDateString()} at {s.startTime}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Requests */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Inbox size={18} color="#6B1D2A" /> Pending Exchange Requests
              </h3>
              <Link to="/exchanges?tab=requests" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                Manage
              </Link>
            </div>
            {receivedRequests.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                All caught up—no pending requests waiting for review.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {receivedRequests.slice(0, 3).map((req) => (
                  <Link
                    key={req._id}
                    to="/exchanges?tab=requests"
                    className="card-cream"
                    style={{ padding: '0.85rem', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{req.sender?.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Offers {req.skillOffered} ↔ Wants {req.skillRequested}
                      </div>
                    </div>
                    <span className="badge badge-warning">Pending</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Messages */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <MessageSquare size={18} color="#6B1D2A" /> Recent Messages
              </h3>
              <Link to="/messages" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                Open Chat
              </Link>
            </div>
            {recentMessages.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Start chatting once an exchange request is accepted.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {recentMessages.map((ex) => {
                  const partner = ex.participants.find((p) => String(p._id) !== String(user?._id));
                  return (
                    <Link
                      key={ex._id}
                      to={`/messages?exchange=${ex._id}`}
                      className="card-cream"
                      style={{ padding: '0.85rem', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
                        <Avatar src={partner?.profileImage} name={partner?.name} size={38} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{partner?.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 230 }}>
                            {ex.lastMessage?.message}
                          </div>
                        </div>
                      </div>
                      {ex.unreadCount > 0 ? (
                        <span className="badge badge-burgundy">{ex.unreadCount} new</span>
                      ) : (
                        <CheckCircle2 size={15} color="#6C4B52" />
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
