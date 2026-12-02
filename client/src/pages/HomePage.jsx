import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Star,
  MapPin,
  Sparkles,
  UserPlus,
  BookOpen,
  Search,
  Handshake,
  Award,
  Quote,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import HeroIllustration from '../components/HeroIllustration';
import Avatar from '../components/Avatar';
import api from '../services/api';

const HOW_IT_WORKS_STEPS = [
  { step: 'Step 1', title: 'Create your profile.', desc: 'Introduce your background, location, and availability.', icon: UserPlus },
  { step: 'Step 2', title: 'Add skills you can teach.', desc: 'List crafts, coding, design, or communication expertise.', icon: BookOpen },
  { step: 'Step 3', title: 'Add skills you want to learn.', desc: 'Define your learning goals and preferred experience level.', icon: Sparkles },
  { step: 'Step 4', title: 'Find matching people.', desc: 'Our mutual matching engine pairs complementary learners.', icon: Search },
  { step: 'Step 5', title: 'Exchange skills and grow together.', desc: 'Chat in real time, schedule sessions, and leave reviews.', icon: Handshake },
];

const POPULAR_SKILL_FALLBACK = [
  { name: 'Python Programming', category: 'Programming' },
  { name: 'Web Development', category: 'Web Development' },
  { name: 'Graphic Design', category: 'Graphic Design' },
  { name: 'UI/UX Design', category: 'Graphic Design' },
  { name: 'Digital Marketing', category: 'Marketing' },
  { name: 'Video Editing', category: 'Video Editing' },
  { name: 'Photography', category: 'Photography' },
  { name: 'Data Analytics', category: 'Data Science' },
  { name: 'Communication Skills', category: 'Communication' },
  { name: 'Excel', category: 'Business' },
];

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/stats/public')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {
    registeredMembers: 8,
    skillsAvailable: 14,
    successfulExchanges: 3,
    averageRating: 4.9,
  };

  const popularSkills = data?.popularSkills?.length
    ? data.popularSkills
    : POPULAR_SKILL_FALLBACK;

  const featuredMembers = data?.featuredMembers || [];
  const testimonials = data?.testimonials || [];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="hero-section">
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '3rem',
            alignItems: 'center',
          }}
        >
          <div>
            <span className="badge badge-butter" style={{ marginBottom: '1.15rem', border: '1px solid var(--border-soft)' }}>
              <Sparkles size={14} /> Exchange Skills. Build Connections. Grow Together.
            </span>
            <h1 style={{ fontSize: 'clamp(2.45rem, 4.8vw, 3.85rem)', marginBottom: '1.25rem' }}>
              Your Skills Are Someone Else&apos;s Opportunity.
            </h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', maxWidth: 540, marginBottom: '2rem' }}>
              Share what you know. Discover what you don&apos;t. Exchange skills and grow together without spending money.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/explore-skills" className="btn btn-primary">
                Explore Skills <ArrowRight size={17} />
              </Link>
              <Link to="/register" className="btn btn-secondary">
                Join SkillBloom
              </Link>
            </div>
          </div>

          <HeroIllustration />
        </div>
      </section>

      {/* A. How It Works */}
      <section id="how-it-works" className="section-pad" style={{ backgroundColor: 'var(--white)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 3rem' }}>
            <span className="badge badge-rose" style={{ marginBottom: '0.6rem' }}>How It Works</span>
            <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', marginBottom: '0.75rem' }}>
              Five Simple Steps to Mutual Mastery
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              No invoices or hourly rates—just generous peers trading real knowledge.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card card-cream card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="badge badge-butter">{item.step}</span>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: 'var(--burgundy)',
                        color: 'var(--butter-yellow)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Icon size={18} />
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.3rem' }}>{item.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* B. Popular Skills */}
      <section className="section-pad" style={{ backgroundColor: 'var(--warm-cream)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.25rem' }}>
            <div>
              <span className="badge badge-butter" style={{ marginBottom: '0.5rem' }}>Popular Skills</span>
              <h2 style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.6rem)' }}>Crafts &amp; Disciplines in High Demand</h2>
            </div>
            <Link to="/explore-skills" className="btn btn-outline btn-sm">
              Browse All Skills <ArrowRight size={15} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))', gap: '1rem' }}>
            {popularSkills.slice(0, 10).map((skill) => (
              <Link
                key={skill._id || skill.name}
                to={`/explore-skills?search=${encodeURIComponent(skill.name)}`}
                className="card card-hover"
                style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}
              >
                <div>
                  <span className="badge badge-beige" style={{ marginBottom: '0.55rem' }}>{skill.category}</span>
                  <h3 style={{ fontSize: '1.3rem' }}>{skill.name}</h3>
                </div>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--burgundy)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  Explore mentors <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* C. Featured Members */}
      <section className="section-pad" style={{ backgroundColor: 'var(--white)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.25rem' }}>
            <div>
              <span className="badge badge-rose" style={{ marginBottom: '0.5rem' }}>Featured Members</span>
              <h2 style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.6rem)' }}>Meet Generous Mentors Ready to Trade</h2>
            </div>
            <Link to="/find-people" className="btn btn-outline btn-sm">
              Find People <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div style={{ display: 'grid', placeItems: 'center', padding: '2rem' }}>
              <div className="spinner" />
            </div>
          ) : (
            <div className="grid-3">
              {featuredMembers.map((member) => (
                <div key={member._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '1rem' }}>
                      <Avatar src={member.profileImage} name={member.name} size={56} />
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontSize: '1.35rem' }}>{member.name}</h3>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <MapPin size={13} /> {member.location || 'Remote'}
                        </p>
                      </div>
                      <span className="badge badge-butter" style={{ marginLeft: 'auto' }}>
                        <Star size={12} fill="#6B1D2A" /> {Number(member.ratingAverage || 5).toFixed(1)}
                      </span>
                    </div>

                    <div style={{ marginBottom: '0.75rem' }}>
                      <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--burgundy)', marginBottom: '0.35rem' }}>
                        Skills Offered
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {(member.skillsToTeach || []).slice(0, 3).map((s, idx) => (
                          <span key={idx} className="badge badge-butter">{s.skillName}</span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                        Skills Wanted
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {(member.skillsToLearn || []).slice(0, 3).map((s, idx) => (
                          <span key={idx} className="badge badge-rose">{s.skillName}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Link to={`/users/${member._id}`} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                    View Profile
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* D. Platform Statistics */}
      <section style={{ backgroundColor: 'var(--deep-burgundy)', color: 'var(--warm-cream)', padding: '4rem 0' }}>
        <div className="container">
          <div className="grid-4" style={{ textAlign: 'center' }}>
            {[
              { label: 'Registered Members', value: stats.registeredMembers },
              { label: 'Skills Available', value: stats.skillsAvailable },
              { label: 'Successful Exchanges', value: stats.successfulExchanges },
              { label: 'Average Rating', value: `${stats.averageRating} / 5` },
            ].map((stat) => (
              <div key={stat.label} style={{ padding: '1rem' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '3rem', fontWeight: 700, color: 'var(--butter-yellow)' }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.95rem', color: 'rgba(255,248,220,0.85)', marginTop: '0.25rem' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Testimonials */}
      <section className="section-pad" style={{ backgroundColor: 'var(--warm-cream)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 2.5rem' }}>
            <span className="badge badge-butter" style={{ marginBottom: '0.5rem' }}>
              <Award size={13} /> Community Voices
            </span>
            <h2 style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.6rem)' }}>Stories from Real Skill Exchanges</h2>
          </div>

          <div className="grid-3">
            {(testimonials.length > 0
              ? testimonials
              : [
                  {
                    _id: '1',
                    comment: 'Trading Python tutorials for Graphic Design critiques helped me launch my first portfolio without spending a dime.',
                    rating: 5,
                    reviewer: { name: 'Aarav Mehta', profession: 'Backend Engineer', location: 'Mumbai' },
                  },
                  {
                    _id: '2',
                    comment: 'SkillBloom matched me with someone in my exact time zone who made SQL analytics crystal clear.',
                    rating: 5,
                    reviewer: { name: 'Maya Chen', profession: 'Product Marketer', location: 'Bengaluru' },
                  },
                  {
                    _id: '3',
                    comment: 'Every session feels respectful, structured, and genuinely energizing. Best peer community online.',
                    rating: 5,
                    reviewer: { name: 'Rohan Deshmukh', profession: 'BI Lead', location: 'Pune' },
                  },
                ]
            ).map((item) => (
              <div key={item._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
                <div>
                  <Quote size={24} color="#C77B83" style={{ marginBottom: '0.65rem' }} />
                  <p style={{ fontSize: '0.96rem', color: 'var(--text-main)' }}>&ldquo;{item.comment}&rdquo;</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--soft-beige)', paddingTop: '0.9rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Avatar src={item.reviewer?.profileImage} name={item.reviewer?.name} size={38} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.reviewer?.name}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {item.reviewer?.profession || item.reviewer?.location}
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-butter">
                    <Star size={12} fill="#6B1D2A" /> {item.rating}.0
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
