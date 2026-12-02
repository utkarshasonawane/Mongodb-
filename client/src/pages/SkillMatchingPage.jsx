import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MapPin, Star, ArrowLeftRight, Send, AlertCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import ExchangeRequestModal from '../components/ExchangeRequestModal';
import api from '../services/api';
import { SKILL_CATEGORIES } from '../utils/constants';

export default function SkillMatchingPage() {
  const [matches, setMatches] = useState([]);
  const [summary, setSummary] = useState({ total: 0, mutualCount: 0, oneWayCount: 0, needsProfileSetup: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [type, setType] = useState('all');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [search, setSearch] = useState('');
  const [selectedMatch, setSelectedMatch] = useState(null);

  const loadMatches = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/matches', {
        params: { type, category, location, search },
      });
      setMatches(data.matches || []);
      setSummary(data.summary || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [type, category, location, search]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  return (
    <DashboardLayout
      title="Intelligent Skill Matching"
      subtitle="Mutual skill compatibility ranked by skill alignment, level, location & availability"
    >
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {summary.needsProfileSetup && (
        <div className="card card-butter" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertCircle size={22} color="#490D1B" />
            <div>
              <strong>Complete your Skills to Teach &amp; Learn!</strong>
              <p style={{ fontSize: '0.88rem', color: 'var(--deep-burgundy)' }}>
                Add at least one skill you can teach and one you want to learn to unlock mutual matches.
              </p>
            </div>
          </div>
          <Link to="/profile" className="btn btn-primary btn-sm">Update My Skills</Link>
        </div>
      )}

      {/* Summary & Filters */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: `All Matches (${summary.total || 0})` },
              { id: 'mutual', label: `Mutual Matches (${summary.mutualCount || 0})` },
              { id: 'one-way', label: `One-Way Opportunities (${summary.oneWayCount || 0})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`btn btn-sm ${type === tab.id ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setType(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem' }}>
          <input
            className="form-control"
            placeholder="Filter by member or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            className="form-control"
            placeholder="Filter by location..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : matches.length === 0 ? (
        <div className="empty-state">
          <Sparkles size={34} color="#6B1D2A" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.65rem', marginBottom: '0.5rem' }}>No skill matches found yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Add more skills you can teach and want to learn in your profile to expand your match pool.
          </p>
          <Link to="/profile" className="btn btn-primary btn-sm">Edit Skills Profile</Link>
        </div>
      ) : (
        <div className="grid-2">
          {matches.map((item) => (
            <div key={item.user._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <Avatar src={item.user.profileImage} name={item.user.name} size={56} />
                    <div>
                      <h3 style={{ fontSize: '1.45rem' }}>{item.user.name}</h3>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {item.user.profession || 'Community Member'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', gap: '0.6rem', marginTop: '0.2rem' }}>
                        <span><MapPin size={12} style={{ display: 'inline' }} /> {item.user.location || 'Remote'}</span>
                        <span><Star size={12} fill="#6B1D2A" style={{ display: 'inline' }} /> {Number(item.user.ratingAverage || 5).toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        backgroundColor: item.matchType === 'mutual' ? 'var(--burgundy)' : 'var(--butter-yellow)',
                        color: item.matchType === 'mutual' ? 'var(--butter-yellow)' : 'var(--deep-burgundy)',
                        padding: '0.45rem 0.9rem',
                        borderRadius: '14px',
                        fontWeight: 700,
                        fontSize: '1.05rem',
                      }}
                    >
                      {item.matchScore}% Match
                    </div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: '0.3rem', color: item.matchType === 'mutual' ? 'var(--burgundy)' : 'var(--text-muted)' }}>
                      {item.matchType === 'mutual' ? 'Mutual Skill Match' : 'One-Way Opportunity'}
                    </div>
                  </div>
                </div>

                {/* Exact Match Breakdown */}
                <div
                  className="card-cream"
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '14px',
                    marginBottom: '0.9rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  {item.iCanTeachThem.length > 0 && (
                    <div style={{ fontSize: '0.84rem' }}>
                      <strong style={{ color: 'var(--burgundy)' }}>You teach:</strong>{' '}
                      {item.iCanTeachThem.map((p) => p.offered).join(', ')}
                    </div>
                  )}
                  {item.theyCanTeachMe.length > 0 && (
                    <div style={{ fontSize: '0.84rem' }}>
                      <strong style={{ color: 'var(--deep-burgundy)' }}>They teach you:</strong>{' '}
                      {item.theyCanTeachMe.map((p) => p.offered).join(', ')}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                    <span className="badge badge-beige">Level Fit: {item.compatibility?.levelMatch}</span>
                    <span className="badge badge-beige">{item.compatibility?.locationMatch}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.3rem' }}>
                      SKILLS OFFERED
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {(item.user.skillsToTeach || []).map((s, idx) => (
                        <span key={idx} className="badge badge-butter">{s.skillName}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                      SKILLS WANTED
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {(item.user.skillsToLearn || []).map((s, idx) => (
                        <span key={idx} className="badge badge-rose">{s.skillName}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <Link to={`/users/${item.user._id}`} className="btn btn-outline btn-sm">
                  View Profile
                </Link>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => setSelectedMatch(item)}
                >
                  <ArrowLeftRight size={14} /> Send Exchange Request
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedMatch && (
        <ExchangeRequestModal
          targetUser={selectedMatch.user}
          defaultOffer={selectedMatch.suggestedOffer}
          defaultRequest={selectedMatch.suggestedRequest}
          onClose={() => setSelectedMatch(null)}
          onSuccess={() => setFeedback(`Exchange request sent to ${selectedMatch.user.name}!`)}
        />
      )}
    </DashboardLayout>
  );
}
