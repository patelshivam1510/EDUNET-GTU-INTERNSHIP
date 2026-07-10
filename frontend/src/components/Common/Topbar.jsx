// src/components/Common/Topbar.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { NotificationService } from '../../services/api';

import { FaMoon, FaSun, FaBell } from 'react-icons/fa';

export default function Topbar({ title, onMenuToggle }) {
  const { user } = useAuth();
  const [unread, setUnread]   = useState(0);
  const [showNotif, setShowNotif] = useState(false);
  const [notifs, setNotifs]   = useState([]);

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifs = async () => {
    try {
      const res = await NotificationService.list({ unread: true });
      setUnread(res.data.unread_count || 0);
      const all = await NotificationService.list({ per_page: 10 });
      setNotifs(all.data.notifications || []);
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await NotificationService.markAllRead();
      setUnread(0);
      setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    } catch {}
  };

  return (
    <header className="topbar">
      {/* Mobile menu toggle */}
      <button className="btn btn-sm btn-outline-secondary d-md-none me-2" onClick={onMenuToggle} style={{ border: 'none', background: 'none', padding: 6 }}>
        ☰
      </button>

      <h1 style={{ fontSize: 17, fontWeight: 700, margin: 0, flex: 1 }}>{title}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Theme is permanently dark premium UI */}

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotif(p => !p)}
            style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontSize: 16, position: 'relative', color: 'transparent' }}
          >
            <FaBell />
            {unread > 0 && (
              <span style={{ position: 'absolute', top: -4, right: -4, background: '#ef4444', color: 'transparent', borderRadius: '50%', fontSize: 9, width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {showNotif && (
            <div style={{ position: 'absolute', right: 0, top: 44, width: 340, background: '#0A0A0A', border: '1px solid var(--border)', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,.5)', zIndex: 1000 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: 'transparent' }}>Notifications {unread > 0 && <span className="badge bg-danger ms-1">{unread}</span>}</span>
                {unread > 0 && <button className="btn btn-link btn-sm p-0 text-decoration-none" onClick={handleMarkAllRead} style={{ fontSize: 11, color: '#FF6B00' }}>Mark all read</button>}
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {notifs.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>No notifications</div>
                ) : notifs.map(n => (
                  <div key={n._id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: n.read ? 'transparent' : 'rgba(255, 107, 0, 0.05)' }}>
                    <div style={{ fontWeight: 600, fontSize: 12, color: '#e0e0e0' }}>{n.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{n.message}</div>
                    <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>{n.created_at?.slice(0,10)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User avatar */}
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255, 107, 0, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#FF6B00', fontSize: 14, flexShrink: 0, border: '1px solid rgba(255, 107, 0, 0.3)' }}>
          {user?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>
      </div>
    </header>
  );
}
