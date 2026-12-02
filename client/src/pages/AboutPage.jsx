import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck, Sparkles, Globe } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';

export default function AboutPage() {
  return (
    <PublicLayout>
      <section className="hero-section">
        <div className="container" style={{ maxWidth: 880, textAlign: 'center' }}>
          <span className="badge badge-butter" style={{ marginBottom: '0.75rem' }}>Our Story &amp; Mission</span>
          <h1 style={{ fontSize: 'clamp(2.3rem, 4.5vw, 3.4rem)', marginBottom: '1.1rem' }}>
            Knowledge Flourishes When Shared Freely.
          </h1>
          <p style={{ fontSize: '1.08rem', color: 'var(--text-muted)' }}>
            SkillBloom was created on a simple conviction: everyone holds expertise valuable to someone else, and learning shouldn&apos;t require hefty tuition fees.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="grid-2">
            {[
              {
                icon: HeartHandshake,
                title: 'Zero-Money Skill Barter',
                desc: 'Whether you trade Python debugging for photography composition or Excel modeling for public speaking, every exchange stays 100% money-free.',
              },
              {
                icon: Sparkles,
                title: 'Intelligent Mutual Matching',
                desc: 'Our matching algorithm weighs mutual skill compatibility, experience level alignment, location, and schedule availability so you meet the right partner faster.',
              },
              {
                icon: ShieldCheck,
                title: 'Trust & Accountability',
                desc: 'Real-time chats are gated to accepted exchanges, sessions are scheduled transparently, and verified reviews build lasting community reputation.',
              },
              {
                icon: Globe,
                title: 'Local & Global Connections',
                desc: 'Meet fellow learners across your city or collaborate remotely across borders with built-in scheduling and live video links.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card card-hover" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: 'var(--butter-yellow)', color: 'var(--deep-burgundy)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.45rem', marginBottom: '0.45rem' }}>{item.title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card card-burgundy" style={{ marginTop: '3rem', textAlign: 'center', padding: '2.75rem 1.5rem' }}>
            <h2 style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>Ready to Start Your First Exchange?</h2>
            <p style={{ maxWidth: 560, margin: '0 auto 1.5rem', color: 'rgba(255,248,220,0.85)' }}>
              Create your profile in minutes, list what you can teach, and discover your ideal learning partner today.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-secondary">Join SkillBloom</Link>
              <Link to="/explore-skills" className="btn btn-outline" style={{ borderColor: 'var(--butter-yellow)', color: 'var(--butter-yellow)' }}>
                Explore Skills
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
