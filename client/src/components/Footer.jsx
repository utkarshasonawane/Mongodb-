import { Link } from 'react-router-dom';
import SkillBloomLogo from './SkillBloomLogo';

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: 'var(--deep-burgundy)',
        color: 'var(--warm-cream)',
        padding: '4rem 0 2rem',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '2.5rem',
            paddingBottom: '2.5rem',
            borderBottom: '1px solid rgba(245, 233, 166, 0.18)',
          }}
        >
          <div>
            <SkillBloomLogo light />
            <p style={{ marginTop: '0.9rem', color: 'rgba(255,248,220,0.8)', fontSize: '0.92rem' }}>
              Exchange Skills. Build Connections. Grow Together. A peer-to-peer learning community built on mutual generosity.
            </p>
          </div>

          <div>
            <h4 style={{ color: 'var(--butter-yellow)', fontSize: '1.2rem', marginBottom: '0.85rem' }}>
              Discover
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
              <Link to="/explore-skills">Explore Skills</Link>
              <Link to="/find-people">Find People</Link>
              <Link to="/matches">Skill Matching</Link>
              <Link to="/about">About Us</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: 'var(--butter-yellow)', fontSize: '1.2rem', marginBottom: '0.85rem' }}>
              Community
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
              <Link to="/register">Join SkillBloom</Link>
              <Link to="/login">Member Login</Link>
              <Link to="/contact">Contact Us</Link>
              <a href="/#how-it-works">How It Works</a>
            </div>
          </div>

          <div>
            <h4 style={{ color: 'var(--butter-yellow)', fontSize: '1.2rem', marginBottom: '0.85rem' }}>
              Zero-Fee Promise
            </h4>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255,248,220,0.8)' }}>
              No tuition, no subscriptions, no gatekeeping. Every session is powered by shared curiosity and mutual respect.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            paddingTop: '1.5rem',
            fontSize: '0.84rem',
            color: 'rgba(255,248,220,0.68)',
          }}
        >
          <span>© {new Date().getFullYear()} SkillBloom. All rights reserved.</span>
          <span>Crafted with Butter Yellow & Burgundy editorial warmth.</span>
        </div>
      </div>
    </footer>
  );
}
