import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Star, Send, Users } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import ExchangeRequestModal from '../components/ExchangeRequestModal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { SKILL_CATEGORIES, EXPERIENCE_LEVELS } from '../utils/constants';

export default function FindPeoplePage() {
  const { isAuthenticated } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [level, setLevel] = useState('');
  const [requestUser, setRequestUser] = useState(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/users', {
        params: { search, category, location, level },
      });
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, location, level]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const content = (
    <div className={isAuthenticated ? '' : 'container section-pad'}>
      <div style={{ marginBottom: '1.75rem' }}>
        <span className="badge badge-rose" style={{ marginBottom: '0.5rem' }}>
          <Users size={13} /> Community Directory
        </span>
        <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.7rem)' }}>Find People to Exchange Skills With</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Connect directly with learners and mentors across coding, design, finance, marketing, and creative arts.
        </p>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
            <input
              className="form-control"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search name, skill, role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Skill Categories</option>
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <input
            className="form-control"
            placeholder="Location (e.g. Mumbai)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <select className="form-control" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Any Experience Level</option>
            {EXPERIENCE_LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : users.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>No members match your filters</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Try broadening your search terms.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearch('');
              setCategory('');
              setLocation('');
              setLevel('');
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {users.map((member) => (
            <div key={member._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.85rem' }}>
                  <Avatar src={member.profileImage} name={member.name} size={54} />
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ fontSize: '1.35rem' }}>{member.name}</h3>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {member.profession || 'SkillBloom Member'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={12} /> {member.location || 'Remote'}
                    </div>
                  </div>
                  <span className="badge badge-butter" style={{ marginLeft: 'auto' }}>
                    <Star size={12} fill="#6B1D2A" /> {Number(member.ratingAverage || 5).toFixed(1)}
                  </span>
                </div>

                {member.bio && (
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
                    {member.bio.slice(0, 115)}{member.bio.length > 115 ? '...' : ''}
                  </p>
                )}

                <div style={{ marginBottom: '0.65rem' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--burgundy)', marginBottom: '0.3rem' }}>
                    Can Teach
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {(member.skillsToTeach || []).length > 0 ? (
                      member.skillsToTeach.slice(0, 3).map((s, i) => (
                        <span key={i} className="badge badge-butter">{s.skillName}</span>
                      ))
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Setting up profile</span>
                    )}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                    Wants to Learn
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {(member.skillsToLearn || []).length > 0 ? (
                      member.skillsToLearn.slice(0, 3).map((s, i) => (
                        <span key={i} className="badge badge-rose">{s.skillName}</span>
                      ))
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Open to ideas</span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                <Link to={`/users/${member._id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                  View Profile
                </Link>
                {isAuthenticated ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setRequestUser(member)}
                  >
                    <Send size={13} /> Request
                  </button>
                ) : (
                  <Link to="/login" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    Connect
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {requestUser && (
        <ExchangeRequestModal
          targetUser={requestUser}
          onClose={() => setRequestUser(null)}
          onSuccess={() => setFeedback(`Exchange request sent to ${requestUser.name}!`)}
        />
      )}
    </div>
  );

  return isAuthenticated ? (
    <DashboardLayout title="Find People" subtitle="Browse mentors and learners across SkillBloom">
      {content}
    </DashboardLayout>
  ) : (
    <PublicLayout>{content}</PublicLayout>
  );
}
