// src/components/Common/Sidebar.js – reusable sidebar component
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { FaSignOutAlt, FaCalendarCheck } from 'react-icons/fa';

export default function Sidebar({ navItems, brandLabel, role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      {/* Brand */}
      <NavLink to="/" className="sidebar-brand" style={{ textDecoration:'none' }}>
        <span style={{ fontSize: 24, color: '#FF6B00', display: 'flex', alignItems: 'center' }} className="glow-orange"><FaCalendarCheck /></span>
        <span style={{ fontWeight: 800, color: 'transparent' }}>BookEase</span>
      </NavLink>

      {/* User chip */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,107,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#FF6B00', fontSize: 14, flexShrink: 0, border: '1px solid rgba(255,107,0,0.3)' }}>
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'transparent', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'capitalize' }}>{role || user?.role}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '8px 0', flex: 1 }}>
        {navItems.map((section, si) => (
          <div key={si}>
            {section.title && (
              <div className="nav-section-title">{section.title}</div>
            )}
            {section.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
                {item.badge && (
                  <span className="ms-auto badge rounded-pill bg-danger" style={{ fontSize: 10 }}>{item.badge}</span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '12px 0' }}>
        <button
          onClick={handleLogout}
          className="nav-link w-100 text-start"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}
        >
          <span className="nav-icon"><FaSignOutAlt /></span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
