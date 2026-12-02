import { useState } from 'react';
import { X, Send } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ExchangeRequestModal({
  targetUser,
  defaultOffer = '',
  defaultRequest = '',
  onClose,
  onSuccess,
}) {
  const { user } = useAuth();
  const myTeachSkills = user?.skillsToTeach?.map((s) => s.skillName) || [];
  const theirTeachSkills = targetUser?.skillsToTeach?.map((s) => s.skillName) || [];

  const [skillOffered, setSkillOffered] = useState(defaultOffer || myTeachSkills[0] || '');
  const [skillRequested, setSkillRequested] = useState(defaultRequest || theirTeachSkills[0] || '');
  const [message, setMessage] = useState(
    `Hi ${targetUser?.name?.split(' ')[0] || 'there'}, I'd love to exchange skills with you on SkillBloom!`
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!skillOffered.trim() || !skillRequested.trim()) {
      setError('Please enter both the skill you offer and the skill you want to learn.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await api.post('/exchanges/requests', {
        receiverId: targetUser._id,
        skillOffered: skillOffered.trim(),
        skillRequested: skillRequested.trim(),
        message,
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.6rem' }}>Propose Skill Exchange</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Send a request to {targetUser?.name}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Skill You Will Teach</label>
            {myTeachSkills.length > 0 ? (
              <select
                className="form-control"
                value={skillOffered}
                onChange={(e) => setSkillOffered(e.target.value)}
              >
                {myTeachSkills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
                {!myTeachSkills.includes(skillOffered) && skillOffered && (
                  <option value={skillOffered}>{skillOffered}</option>
                )}
              </select>
            ) : (
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Python Programming"
                value={skillOffered}
                onChange={(e) => setSkillOffered(e.target.value)}
                required
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Skill You Want to Learn from {targetUser?.name?.split(' ')[0]}</label>
            {theirTeachSkills.length > 0 ? (
              <select
                className="form-control"
                value={skillRequested}
                onChange={(e) => setSkillRequested(e.target.value)}
              >
                {theirTeachSkills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
                {!theirTeachSkills.includes(skillRequested) && skillRequested && (
                  <option value={skillRequested}>{skillRequested}</option>
                )}
              </select>
            ) : (
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Graphic Design"
                value={skillRequested}
                onChange={(e) => setSkillRequested(e.target.value)}
                required
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Personal Introduction & Availability Note</label>
            <textarea
              className="form-control"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your goals and preferred schedule..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.2rem' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={15} />
              {submitting ? 'Sending...' : 'Send Exchange Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
