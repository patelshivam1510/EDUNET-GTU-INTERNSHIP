// src/components/Admin/AdminLayout.js
import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../Common/Sidebar';
import Topbar  from '../Common/Topbar';

import { FaHome, FaCalendarAlt, FaUsers, FaUserMd, FaTags, FaRobot, FaCog } from 'react-icons/fa';

const ADMIN_NAV = [
  {
    title: 'Overview',
    items: [
      { to: '/admin',              end: true, icon: <FaHome />, label: 'Dashboard' },
      { to: '/admin/appointments',            icon: <FaCalendarAlt />, label: 'All Appointments' },
    ],
  },
  {
    title: 'Management',
    items: [
      { to: '/admin/users',      icon: <FaUsers />, label: 'Manage Users' },
      { to: '/admin/providers',  icon: <FaUserMd />, label: 'Manage Providers' },
      { to: '/admin/categories', icon: <FaTags />, label: 'Categories' },
    ],
  },
  {
    title: 'System',
    items: [
      { to: '/admin/ai-settings', icon: <FaRobot />, label: 'AI Settings' },
      { to: '/admin/settings',    icon: <FaCog />,  label: 'System Settings' },
    ],
  },
];

const TITLES = {
  '/admin':               'Admin Dashboard',
  '/admin/users':         'Manage Users',
  '/admin/providers':     'Manage Providers',
  '/admin/categories':    'Categories',
  '/admin/appointments':  'All Appointments',
  '/admin/ai-settings':   'AI Settings',
  '/admin/settings':      'System Settings',
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="app-wrapper">
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Sidebar navItems={ADMIN_NAV} role="Administrator" />
      </div>
      <div className="main-content">
        <Topbar
          title={TITLES[location.pathname] || 'Admin'}
          onMenuToggle={() => setSidebarOpen(p => !p)}
        />
        <div className="page-content fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
