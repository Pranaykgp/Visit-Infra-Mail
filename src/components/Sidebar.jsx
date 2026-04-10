import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  AlertTriangle,
  Bot,
  Clock,
  Users,
  Zap,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useMe, useRunPipeline } from '../hooks/useApi';
import './Sidebar.css';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/attention', icon: AlertTriangle, label: 'Needs Attention' },
  { to: '/ai-handling', icon: Bot, label: 'AI Handling' },
  { to: '/followups', icon: Clock, label: 'Follow-ups' },
  { to: '/contacts', icon: Users, label: 'Contacts' },
];

export default function Sidebar() {
  const { data: user } = useMe();
  const runPipeline = useRunPipeline();
  const location = useLocation();

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar__brand">
        <div className="sidebar__logo">
          <Sparkles size={18} />
        </div>
        <span className="sidebar__title">Inbox OS</span>
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
            end={item.to === '/'}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="sidebar__indicator"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <item.icon size={16} />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Pipeline Action */}
      <div className="sidebar__actions">
        <button
          className="sidebar__pipeline-btn"
          onClick={() => runPipeline.mutate()}
          disabled={runPipeline.isPending}
        >
          <Zap size={14} />
          <span>{runPipeline.isPending ? 'Running…' : 'Run AI Pipeline'}</span>
        </button>
      </div>

      {/* User */}
      <div className="sidebar__user">
        {user && (
          <>
            <div className="sidebar__avatar">
              {(user.name || user.email || '?')[0].toUpperCase()}
            </div>
            <div className="sidebar__user-info">
              <span className="sidebar__user-name">{user.name || 'User'}</span>
              <span className="sidebar__user-email">{user.email}</span>
            </div>
            <button
              className="sidebar__logout"
              onClick={() => {
                fetch('/auth/logout', { method: 'POST', credentials: 'include' })
                  .then(() => (window.location.href = '/auth/login'));
              }}
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
