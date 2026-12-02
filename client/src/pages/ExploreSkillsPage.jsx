import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Users, Plus, X, MapPin, Star, Compass } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import ExchangeRequestModal from '../components/ExchangeRequestModal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { SKILL_CATEGORIES, EXPERIENCE_LEVELS } from '../utils/constants';

export default function ExploreSkillsPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();

  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('');
  const [location, setLocation] = useState('');
  const [sort, setSort] = useState('popularity');

  const [selectedSkill, setSelectedSkill] = useState(null);
  const [requestTarget, setRequestTarget] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: '', category: SKILL_CATEGORIES[0], description: '' });
  const [feedback, setFeedback] = useState('');

  const fetchSkills = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/skills', {
        params: { search, category: category === 'All' ? '' : category, level, location, sort },
      });
      setSkills(data.skills || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, level, location, sort]);

  useEffect(() => {
    fetchSkills();
  }, [fetchSkills]);

  useEffect(() => {
    api.get('/skills/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await api.post('/skills', newSkill);
      setShowAddModal(false);
      setNewSkill({ name: '', category: SKILL_CATEGORIES[0], description: '' });
      setFeedback('New skill added to the SkillBloom catalog.');
      fetchSkills();
    } catch (err) {
      setError(err.message);
    }
  };

  const content = (
    <div className={isAuthenticated ? '' : 'container section-pad'}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <span className="badge badge-butter" style={{ marginBottom: '0.5rem' }}>
            <Compass size={13} /> Skill Discovery
          </span>
          <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.7rem)' }}>Explore Skills &amp; Mentors</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Filter by category, mentor experience level, or city to discover what you can learn next.
          </p>
        </div>
        {isAuthenticated && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
            <Plus size={16} /> Add Skill to Catalog
          </button>
        )}
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
            <input
              className="form-control"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search skills (e.g. Python)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All Categories</option>
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select className="form-control" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Any Experience Level</option>
            {EXPERIENCE_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>

          <input
            className="form-control"
            placeholder="Filter by location..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <select className="form-control" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="popularity">Sort: Most Popular</option>
            <option value="teachers">Sort: Most Teachers</option>
            <option value="name">Sort: A – Z</option>
          </select>
        </div>

        {/* Category quick pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '1rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${category === 'All' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setCategory('All')}
          >
            All
          </button>
          {(categories.length > 0 ? categories : SKILL_CATEGORIES.map((c) => ({ name: c }))).map((c) => (
            <button
              key={c.name}
              type="button"
              className={`btn btn-sm ${category === c.name ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setCategory(c.name)}
            >
              {c.name} {c.count !== undefined ? `(${c.count})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : skills.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>No skills match your filters</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Try clearing your location or experience filter to see all community skills.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLevel('');
              setLocation('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {skills.map((skill) => (
            <div key={skill._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span className="badge badge-butter">{skill.category}</span>
                  <span className="badge badge-beige">
                    <Users size={12} /> {skill.availableTeachers || 0} teachers
                  </span>
                </div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{skill.name}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{skill.description}</p>
              </div>

              <div>
                {skill.mentors?.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.9rem' }}>
                    {skill.mentors.slice(0, 4).map((m) => (
                      <Avatar key={m._id} src={m.profileImage} name={m.name} size={28} />
                    ))}
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: '0.25rem' }}>
                      Available mentors
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => setSelectedSkill(skill)}
                >
                  Explore
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skill Mentors Drawer / Modal */}
      {selectedSkill && (
        <div className="modal-backdrop" onClick={() => setSelectedSkill(null)}>
          <div className="modal-card" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <span className="badge badge-butter" style={{ marginBottom: '0.4rem' }}>{selectedSkill.category}</span>
                <h2 style={{ fontSize: '1.9rem' }}>{selectedSkill.name}</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{selectedSkill.description}</p>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedSkill(null)}>
                <X size={16} />
              </button>
            </div>

            <h4 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>
              Available Mentors ({selectedSkill.mentors?.length || 0})
            </h4>

            {selectedSkill.mentors?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {selectedSkill.mentors.map((mentor) => (
                  <div
                    key={mentor._id}
                    className="card-cream"
                    style={{
                      padding: '0.95rem',
                      borderRadius: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.85rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <Avatar src={mentor.profileImage} name={mentor.name} size={44} />
                      <div>
                        <div style={{ fontWeight: 700 }}>{mentor.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span><MapPin size={12} style={{ display: 'inline' }} /> {mentor.location || 'Remote'}</span>
                          <span><Star size={12} fill="#6B1D2A" style={{ display: 'inline' }} /> {Number(mentor.ratingAverage || 5).toFixed(1)}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link to={`/users/${mentor._id}`} className="btn btn-ghost btn-sm">
                        View Profile
                      </Link>
                      {isAuthenticated ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setRequestTarget({ user: mentor, skill: selectedSkill.name });
                            setSelectedSkill(null);
                          }}
                        >
                          Request Exchange
                        </button>
                      ) : (
                        <Link to="/login" className="btn btn-primary btn-sm">
                          Login to Request
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '1.75rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>
                  No mentors listed this skill yet. Be the first to teach it from your profile!
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {requestTarget && (
        <ExchangeRequestModal
          targetUser={requestTarget.user}
          defaultRequest={requestTarget.skill}
          onClose={() => setRequestTarget(null)}
          onSuccess={() => setFeedback(`Exchange request sent to ${requestTarget.user.name}!`)}
        />
      )}

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.6rem' }}>Add a Skill to Catalog</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAddModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddSkill}>
              <div className="form-group">
                <label className="form-label">Skill Name</label>
                <input
                  className="form-control"
                  value={newSkill.name}
                  onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  value={newSkill.category}
                  onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  value={newSkill.description}
                  onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Add Skill
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  return isAuthenticated ? (
    <DashboardLayout title="Explore Skills" subtitle="Discover skills and available peer mentors">
      {content}
    </DashboardLayout>
  ) : (
    <PublicLayout>{content}</PublicLayout>
  );
}
