import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Star, Send } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ReviewsPage() {
  const { user, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();

  const [received, setReceived] = useState([]);
  const [given, setGiven] = useState([]);
  const [pendingExchanges, setPendingExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [selectedExchange, setSelectedExchange] = useState(searchParams.get('exchange') || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/reviews/overview');
      setReceived(data.received || []);
      setGiven(data.given || []);
      const pending = data.pendingReviewExchanges || [];
      setPendingExchanges(pending);
      if (pending.length > 0 && !selectedExchange) {
        setSelectedExchange(pending[0]._id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');
      const { data } = await api.post('/reviews', {
        exchangeId: selectedExchange,
        rating,
        comment,
      });
      setFeedback(data.message);
      setComment('');
      setRating(5);
      await refreshUser();
      loadOverview();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Reviews & Ratings"
      subtitle="Share honest teaching feedback after completed exchanges and view community testimonials"
    >
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Write Review Form for Completed Exchanges */}
      <div className="card card-butter" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.65rem', marginBottom: '0.4rem' }}>Review a Completed Exchange</h2>
        {pendingExchanges.length === 0 ? (
          <p style={{ fontSize: '0.92rem', color: 'var(--deep-burgundy)' }}>
            You have no completed exchanges awaiting your review right now. Once an exchange is marked Completed, you can rate your partner here.
          </p>
        ) : (
          <form onSubmit={handleSubmitReview}>
            <div className="grid-2" style={{ marginTop: '0.85rem' }}>
              <div className="form-group">
                <label className="form-label">Select Completed Exchange</label>
                <select
                  className="form-control"
                  value={selectedExchange}
                  onChange={(e) => setSelectedExchange(e.target.value)}
                  required
                >
                  {pendingExchanges.map((ex) => {
                    const partner = ex.participants.find((p) => String(p._id) !== String(user?._id));
                    return (
                      <option key={ex._id} value={ex._id}>
                        Exchange with {partner?.name}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Your Rating</label>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', paddingTop: '0.35rem' }}>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem' }}
                      aria-label={`Rate ${num} stars`}
                    >
                      <Star
                        size={26}
                        fill={num <= rating ? '#6B1D2A' : 'none'}
                        color="#6B1D2A"
                      />
                    </button>
                  ))}
                  <span style={{ fontWeight: 700, marginLeft: '0.5rem' }}>{rating} / 5</span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Feedback on Teaching &amp; Collaboration</label>
              <textarea
                className="form-control"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the teaching clarity, pacing, and mutual exchange?"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={15} /> {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: '1.55rem', marginBottom: '1rem' }}>Reviews Received ({received.length})</h3>
            {received.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No reviews received yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {received.map((rev) => (
                  <div key={rev._id} className="card-cream" style={{ padding: '1rem', borderRadius: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Avatar src={rev.reviewer?.profileImage} name={rev.reviewer?.name} size={34} />
                        <strong>{rev.reviewer?.name}</strong>
                      </div>
                      <span className="badge badge-butter"><Star size={12} fill="#6B1D2A" /> {rev.rating}.0</span>
                    </div>
                    <p style={{ fontSize: '0.9rem' }}>&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.55rem', marginBottom: '1rem' }}>Reviews You Gave ({given.length})</h3>
            {given.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>You haven&apos;t reviewed anyone yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {given.map((rev) => (
                  <div key={rev._id} className="card-cream" style={{ padding: '1rem', borderRadius: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Avatar src={rev.reviewedUser?.profileImage} name={rev.reviewedUser?.name} size={34} />
                        <strong>For {rev.reviewedUser?.name}</strong>
                      </div>
                      <span className="badge badge-butter"><Star size={12} fill="#6B1D2A" /> {rev.rating}.0</span>
                    </div>
                    <p style={{ fontSize: '0.9rem' }}>&ldquo;{rev.comment}&rdquo;</p>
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
