import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plus, Trash2, Save, Upload, Sparkles, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  SKILL_CATEGORIES,
  EXPERIENCE_LEVELS,
  PREFERRED_LEVELS,
  AVAILABILITY_OPTIONS,
} from '../utils/constants';

export default function UserProfilePage({ isSettings = false }) {
  const { user, updateUser, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const isSetup = searchParams.get('setup') === 'true';

  const [form, setForm] = useState({
    name: '',
    email: '',
    location: '',
    bio: '',
    education: '',
    profession: '',
    experienceLevel: 'Intermediate',
    linkedinUrl: '',
    portfolioUrl: '',
    availability: [],
    skillsToTeach: [],
    skillsToLearn: [],
  });

  const [newTeach, setNewTeach] = useState({
    skillName: '',
    category: SKILL_CATEGORIES[0],
    experienceLevel: 'Intermediate',
    description: '',
    availability: 'Weekends',
  });

  const [newLearn, setNewLearn] = useState({
    skillName: '',
    category: SKILL_CATEGORIES[0],
    preferredLevel: 'Beginner',
    learningGoals: '',
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        location: user.location || '',
        bio: user.bio || '',
        education: user.education || '',
        profession: user.profession || '',
        experienceLevel: user.experienceLevel || 'Intermediate',
        linkedinUrl: user.linkedinUrl || '',
        portfolioUrl: user.portfolioUrl || '',
        availability: user.availability || [],
        skillsToTeach: user.skillsToTeach || [],
        skillsToLearn: user.skillsToLearn || [],
      });
    }
  }, [user]);

  const toggleAvailability = (slot) => {
    setForm((prev) => {
      const exists = prev.availability.includes(slot);
      return {
        ...prev,
        availability: exists
          ? prev.availability.filter((s) => s !== slot)
          : [...prev.availability, slot],
      };
    });
  };

  const addTeachSkill = () => {
    if (!newTeach.skillName.trim()) return;
    setForm((prev) => ({
      ...prev,
      skillsToTeach: [...prev.skillsToTeach, { ...newTeach, skillName: newTeach.skillName.trim() }],
    }));
    setNewTeach({
      skillName: '',
      category: SKILL_CATEGORIES[0],
      experienceLevel: 'Intermediate',
      description: '',
      availability: 'Weekends',
    });
  };

  const removeTeachSkill = (idx) => {
    setForm((prev) => ({
      ...prev,
      skillsToTeach: prev.skillsToTeach.filter((_, i) => i !== idx),
    }));
  };

  const addLearnSkill = () => {
    if (!newLearn.skillName.trim()) return;
    setForm((prev) => ({
      ...prev,
      skillsToLearn: [...prev.skillsToLearn, { ...newLearn, skillName: newLearn.skillName.trim() }],
    }));
    setNewLearn({
      skillName: '',
      category: SKILL_CATEGORIES[0],
      preferredLevel: 'Beginner',
      learningGoals: '',
    });
  };

  const removeLearnSkill = (idx) => {
    setForm((prev) => ({
      ...prev,
      skillsToLearn: prev.skillsToLearn.filter((_, i) => i !== idx),
    }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setError('');
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/users/upload-avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(data.user);
      setMessage('Profile picture updated!');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      setMessage('');
      const { data } = await api.put('/users/profile', form);
      updateUser(data.user);
      await refreshUser();
      setMessage('Your profile and skills have been saved!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title={isSettings ? 'Account Settings & Profile' : 'My Profile & Skills'}
      subtitle="Manage your personal bio, availability, skills you teach, and skills you want to learn"
    >
      {isSetup && (
        <div className="card card-butter" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Sparkles size={22} color="#490D1B" />
            <div>
              <strong>Welcome to SkillBloom! Let&apos;s set up your profile.</strong>
              <p style={{ fontSize: '0.88rem' }}>
                Add at least one skill you can teach and one skill you want to learn, then click Save Profile.
              </p>
            </div>
          </div>
          <Link to="/matches" className="btn btn-primary btn-sm">Find Matches</Link>
        </div>
      )}

      {message && (
        <div className="alert alert-success">
          <CheckCircle2 size={16} /> {message}
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Basic Info Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
              <Avatar src={user?.profileImage} name={form.name} size={76} />
              <div>
                <h2 style={{ fontSize: '1.75rem' }}>{form.name || 'Your Name'}</h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Profile Completion: <strong>{user?.profileCompletion || 40}%</strong>
                </p>
                <label className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem', cursor: 'pointer' }}>
                  <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Photo'}
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarUpload} />
                </label>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-control" value={form.email} disabled style={{ backgroundColor: 'var(--warm-cream)' }} />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                className="form-control"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, Country"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Profession / Role</label>
              <input
                className="form-control"
                value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
                placeholder="e.g. Product Designer, Student"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Education</label>
              <input
                className="form-control"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                placeholder="e.g. B.Tech Computer Science"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Overall Experience Level</label>
              <select
                className="form-control"
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
              >
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">LinkedIn Profile URL</label>
              <input
                className="form-control"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Portfolio / GitHub URL</label>
              <input
                className="form-control"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Short Bio</label>
            <textarea
              className="form-control"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell fellow learners about your background and what excites you..."
            />
          </div>

          <div>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Teaching &amp; Learning Availability
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {AVAILABILITY_OPTIONS.map((slot) => {
                const active = form.availability.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => toggleAvailability(slot)}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SKILLS I CAN TEACH */}
        <div className="card">
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.25rem' }}>Skills I Can Teach</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
            Add the skills you are comfortable mentoring others in.
          </p>

          {form.skillsToTeach.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
              {form.skillsToTeach.map((skill, idx) => (
                <div key={idx} className="card-cream" style={{ padding: '1rem', borderRadius: '14px', position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => removeTeachSkill(idx)}
                    style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#9e2a3b' }}
                    title="Remove skill"
                  >
                    <Trash2 size={15} />
                  </button>
                  <span className="badge badge-butter" style={{ marginBottom: '0.4rem' }}>{skill.category}</span>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{skill.skillName}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--burgundy)', fontWeight: 600 }}>
                    {skill.experienceLevel} • {skill.availability}
                  </div>
                  {skill.description && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>{skill.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="card-cream" style={{ padding: '1.1rem', borderRadius: '14px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>+ Add a Skill to Teach</div>
            <div className="grid-2" style={{ gap: '0.75rem' }}>
              <input
                className="form-control"
                placeholder="Skill name (e.g. Python Programming)"
                value={newTeach.skillName}
                onChange={(e) => setNewTeach({ ...newTeach, skillName: e.target.value })}
              />
              <select
                className="form-control"
                value={newTeach.category}
                onChange={(e) => setNewTeach({ ...newTeach, category: e.target.value })}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                className="form-control"
                value={newTeach.experienceLevel}
                onChange={(e) => setNewTeach({ ...newTeach, experienceLevel: e.target.value })}
              >
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <input
                className="form-control"
                placeholder="Teaching availability (e.g. Weekends)"
                value={newTeach.availability}
                onChange={(e) => setNewTeach({ ...newTeach, availability: e.target.value })}
              />
            </div>
            <input
              className="form-control"
              style={{ marginTop: '0.75rem' }}
              placeholder="Short description of what you can cover..."
              value={newTeach.description}
              onChange={(e) => setNewTeach({ ...newTeach, description: e.target.value })}
            />
            <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }} onClick={addTeachSkill}>
              <Plus size={15} /> Add Teaching Skill
            </button>
          </div>
        </div>

        {/* SKILLS I WANT TO LEARN */}
        <div className="card">
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.25rem' }}>Skills I Want to Learn</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
            Tell SkillBloom what you want to learn so our matching engine finds your ideal partners.
          </p>

          {form.skillsToLearn.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
              {form.skillsToLearn.map((skill, idx) => (
                <div key={idx} className="card-cream" style={{ padding: '1rem', borderRadius: '14px', position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => removeLearnSkill(idx)}
                    style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#9e2a3b' }}
                    title="Remove skill"
                  >
                    <Trash2 size={15} />
                  </button>
                  <span className="badge badge-rose" style={{ marginBottom: '0.4rem' }}>{skill.category}</span>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{skill.skillName}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    Preferred Level: {skill.preferredLevel}
                  </div>
                  {skill.learningGoals && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>{skill.learningGoals}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="card-cream" style={{ padding: '1.1rem', borderRadius: '14px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>+ Add a Skill to Learn</div>
            <div className="grid-3" style={{ gap: '0.75rem' }}>
              <input
                className="form-control"
                placeholder="Skill name (e.g. Graphic Design)"
                value={newLearn.skillName}
                onChange={(e) => setNewLearn({ ...newLearn, skillName: e.target.value })}
              />
              <select
                className="form-control"
                value={newLearn.category}
                onChange={(e) => setNewLearn({ ...newLearn, category: e.target.value })}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                className="form-control"
                value={newLearn.preferredLevel}
                onChange={(e) => setNewLearn({ ...newLearn, preferredLevel: e.target.value })}
              >
                {PREFERRED_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <input
              className="form-control"
              style={{ marginTop: '0.75rem' }}
              placeholder="Your learning goals (e.g. Build a personal portfolio)..."
              value={newLearn.learningGoals}
              onChange={(e) => setNewLearn({ ...newLearn, learningGoals: e.target.value })}
            />
            <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }} onClick={addLearnSkill}>
              <Plus size={15} /> Add Learning Skill
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Complete Profile'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
