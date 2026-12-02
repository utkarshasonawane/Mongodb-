import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import SkillBloomLogo from './SkillBloomLogo';
import Avatar from './Avatar';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" onClick={() => setMobileOpen(false)}>
          <SkillBloomLogo />
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/explore-skills" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore Skills
          </NavLink>
          <NavLink to="/find-people" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Find People
          </NavLink>
          <a href="/#how-it-works" className="nav-link">
            How It Works
          </a>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About
          </NavLink>
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn btn-secondary btn-sm">
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <Link to="/profile" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <Avatar src={user?.profileImage} name={user?.name} size={36} />
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout} title="Log out">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          style={{
            backgroundColor: 'var(--warm-cream)',
            borderTop: '1px solid var(--border-soft)',
            padding: '1rem 1.25rem 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <Link to="/" onClick={() => setMobileOpen(false)} className="nav-link">Home</Link>
          <Link to="/explore-skills" onClick={() => setMobileOpen(false)} className="nav-link">Explore Skills</Link>
          <Link to="/find-people" onClick={() => setMobileOpen(false)} className="nav-link">Find People</Link>
          <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className="nav-link">How It Works</a>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="nav-link">About</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="nav-link">Contact Us</Link>
          <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '0.5rem' }}>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="btn btn-primary btn-sm">
                  Dashboard
                </Link>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-outline btn-sm">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
