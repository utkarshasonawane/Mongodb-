import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Compass,
  Sparkles,
  Inbox,
  Repeat,
  MessageSquare,
  Calendar,
  Star,
  Settings,
  LogOut,
  Shield,
  Bell,
  Menu,
  X,
} from 'lucide-react';
import SkillBloomLogo from '../components/SkillBloomLogo';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';

export default function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const { socket } = useSocket() || {};
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadNotifCount(data.unreadCount || 0);
    } catch {
      // Ignore silent failure
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onNewNotif = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadNotifCount((prev) => prev + 1);
    };
    socket.on('notification:new', onNewNotif);
    return () => socket.off('notification:new', onNewNotif);
  }, [socket]);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifCount(0);
    } catch {
      // Ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', to: '/profile', icon: User },
    { label: 'Explore Skills', to: '/explore-skills', icon: Compass },
    { label: 'Find Matches', to: '/matches', icon: Sparkles },
    { label: 'Exchange Requests', to: '/exchanges?tab=requests', icon: Inbox },
    { label: 'My Exchanges', to: '/exchanges', icon: Repeat },
    { label: 'Messages', to: '/messages', icon: MessageSquare },
    { label: 'Sessions', to: '/sessions', icon: Calendar },
    { label: 'Reviews', to: '/reviews', icon: Star },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

  return (
    <div className="dashboard-shell">
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link to="/" onClick={() => setSidebarOpen(false)}>
              <SkillBloomLogo light size={30} />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="mobile-menu-btn"
              style={{ color: 'var(--butter-yellow)', borderColor: 'rgba(245,233,166,0.3)' }}
            >
              <X size={18} />
            </button>
          </div>

          <nav className="sidebar-nav" aria-label="Dashboard navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === '/dashboard' || item.to === '/exchanges'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Shield size={17} />
                <span>Admin Dashboard</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div style={{ borderTop: '1px solid rgba(245,233,166,0.16)', paddingTop: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.9rem' }}>
            <Avatar src={user?.profileImage} name={user?.name} size={38} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--butter-yellow)', truncate: true }}>
                {user?.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,248,220,0.7)' }}>
                {user?.role === 'admin' ? 'Administrator' : user?.location || 'SkillBloom Member'}
              </div>
            </div>
          </div>

          <button type="button" className="sidebar-link" onClick={handleLogout}>
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 style={{ fontSize: '1.65rem' }}>{title}</h1>
              {subtitle && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{subtitle}</p>}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', position: 'relative' }}>
            <Link to="/find-people" className="btn btn-ghost btn-sm">
              Find People
            </Link>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setNotifOpen((p) => !p)}
              style={{ position: 'relative' }}
              aria-label="Notifications"
            >
              <Bell size={16} />
              {unreadNotifCount > 0 && (
                <span
                  style={{
                    backgroundColor: 'var(--burgundy)',
                    color: 'white',
                    borderRadius: '999px',
                    padding: '0.05rem 0.42rem',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                  }}
                >
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                className="card"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '115%',
                  width: 340,
                  maxHeight: 400,
                  overflowY: 'auto',
                  padding: '1rem',
                  zIndex: 60,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <strong style={{ color: 'var(--deep-burgundy)' }}>Notifications</strong>
                  {unreadNotifCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--burgundy)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No notifications yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {notifications.slice(0, 8).map((n) => (
                      <Link
                        key={n._id}
                        to={n.link || '/dashboard'}
                        onClick={() => setNotifOpen(false)}
                        style={{
                          padding: '0.65rem',
                          borderRadius: '10px',
                          backgroundColor: n.isRead ? 'var(--warm-cream)' : 'var(--butter-yellow)',
                          border: '1px solid var(--border-soft)',
                          display: 'block',
                        }}
                      >
                        <div style={{ fontSize: '0.83rem', fontWeight: 700, color: 'var(--deep-burgundy)' }}>
                          {n.title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{n.message}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <div className="dashboard-content">{children}</div>
      </div>
    </div>
  );
}
