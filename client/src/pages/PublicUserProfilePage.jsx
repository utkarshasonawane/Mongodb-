import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Star, Briefcase, GraduationCap, ExternalLink, Send, Flag } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import ExchangeRequestModal from '../components/ExchangeRequestModal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function PublicUserProfilePage() {
  const { id } = useParams();
  const { isAuthenticated, user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [matchInfo, setMatchInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/users/${id}`);
        setProfile(data.user);
        setReviews(data.reviews || []);

        if (isAuthenticated && String(currentUser?._id) !== String(id)) {
          api.get(`/matches/${id}`).then((res) => setMatchInfo(res.data.match)).catch(() => {});
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isAuthenticated, currentUser?._id]);

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/users/${id}/report`, { reason: reportReason });
      setFeedback('Report submitted for moderation review.');
      setShowReportModal(false);
      setReportReason('');
    } catch (err) {
      setError(err.message);
    }
  };

  const inner = loading ? (
    <div style={{ display: 'grid', placeItems: 'center', padding: '5rem' }}>
      <div className="spinner" />
    </div>
  ) : error ? (
    <div className="container section-pad">
      <div className="alert alert-error">{error}</div>
    </div>
  ) : (
    <div className={isAuthenticated ? '' : 'container section-pad'}>
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Avatar src={profile.profileImage} name={profile.name} size={86} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '2.2rem' }}>{profile.name}</h1>
                {matchInfo && (
                  <span className="badge badge-burgundy">
                    {matchInfo.matchScore}% {matchInfo.matchType === 'mutual' ? 'Mutual Match' : 'Match'}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                {profile.profession && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Briefcase size={14} /> {profile.profession}
                  </span>
                )}
                {profile.education && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <GraduationCap size={14} /> {profile.education}
                  </span>
                )}
                {profile.location && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={14} /> {profile.location}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.6rem' }}>
                <span className="badge badge-butter">
                  <Star size={12} fill="#6B1D2A" /> {Number(profile.ratingAverage || 5).toFixed(1)} ({profile.ratingCount || 0} reviews)
                </span>
                <span className="badge badge-beige">{profile.completedExchangesCount || 0} Exchanges Completed</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {isAuthenticated && String(currentUser?._id) !== String(profile._id) && (
              <>
                <button type="button" className="btn btn-primary" onClick={() => setShowRequestModal(true)}>
                  <Send size={15} /> Send Exchange Request
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowReportModal(true)} title="Report user">
                  <Flag size={14} />
                </button>
              </>
            )}
            {!isAuthenticated && (
              <Link to="/login" className="btn btn-primary">
                Login to Exchange Skills
              </Link>
            )}
          </div>
        </div>

        {profile.bio && (
          <p style={{ marginTop: '1.25rem', fontSize: '0.98rem', color: 'var(--text-main)', maxWidth: 820 }}>
            {profile.bio}
          </p>
        )}

        {(profile.linkedinUrl || profile.portfolioUrl) && (
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            {profile.linkedinUrl && (
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                LinkedIn <ExternalLink size={13} />
              </a>
            )}
            {profile.portfolioUrl && (
              <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                Portfolio <ExternalLink size={13} />
              </a>
            )}
          </div>
        )}
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.9rem' }}>Skills {profile.name.split(' ')[0]} Can Teach</h3>
          {profile.skillsToTeach?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {profile.skillsToTeach.map((s, i) => (
                <div key={i} className="card-cream" style={{ padding: '0.9rem', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{s.skillName}</strong>
                    <span className="badge badge-butter">{s.experienceLevel}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--burgundy)', marginTop: '0.15rem' }}>
                    {s.category} • {s.availability}
                  </div>
                  {s.description && <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>{s.description}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No teaching skills listed yet.</p>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.9rem' }}>Skills {profile.name.split(' ')[0]} Wants to Learn</h3>
          {profile.skillsToLearn?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {profile.skillsToLearn.map((s, i) => (
                <div key={i} className="card-cream" style={{ padding: '0.9rem', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{s.skillName}</strong>
                    <span className="badge badge-rose">Prefers: {s.preferredLevel}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{s.category}</div>
                  {s.learningGoals && <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>{s.learningGoals}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No learning goals listed yet.</p>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="card">
        <h3 style={{ fontSize: '1.6rem', marginBottom: '1rem' }}>Reviews &amp; Feedback ({reviews.length})</h3>
        {reviews.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No reviews yet.</p>
        ) : (
          <div className="grid-2">
            {reviews.map((rev) => (
              <div key={rev._id} className="card-cream" style={{ padding: '1rem', borderRadius: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Avatar src={rev.reviewer?.profileImage} name={rev.reviewer?.name} size={34} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{rev.reviewer?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rev.reviewer?.location}</div>
                    </div>
                  </div>
                  <span className="badge badge-butter"><Star size={12} fill="#6B1D2A" /> {rev.rating}.0</span>
                </div>
                <p style={{ fontSize: '0.88rem' }}>&ldquo;{rev.comment}&rdquo;</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {showRequestModal && (
        <ExchangeRequestModal
          targetUser={profile}
          defaultOffer={matchInfo?.suggestedOffer}
          defaultRequest={matchInfo?.suggestedRequest}
          onClose={() => setShowRequestModal(false)}
          onSuccess={() => setFeedback(`Exchange request sent to ${profile.name}!`)}
        />
      )}

      {showReportModal && (
        <div className="modal-backdrop" onClick={() => setShowReportModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.6rem' }}>Report {profile.name}</h3>
            <form onSubmit={handleReport}>
              <div className="form-group">
                <label className="form-label">Reason for Report</label>
                <textarea
                  className="form-control"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Describe the issue..."
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowReportModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-danger">Submit Report</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  return isAuthenticated ? (
    <DashboardLayout title={profile?.name || 'Member Profile'} subtitle="Member skills, bio, and verified reviews">
      {inner}
    </DashboardLayout>
  ) : (
    <PublicLayout>{inner}</PublicLayout>
  );
}
