// src/components/Provider/ProviderLayout.js
import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../Common/Sidebar';
import Topbar  from '../Common/Topbar';

import { FaHome, FaCalendarCheck, FaChartBar, FaCog, FaPlaneDeparture } from 'react-icons/fa';

const PROVIDER_NAV = [
  {
    title: 'Main',
    items: [
      { to: '/provider',          end: true, icon: <FaHome />, label: 'Dashboard' },
      { to: '/provider/schedule',            icon: <FaCalendarCheck />, label: 'My Schedule' },
      { to: '/provider/analytics',           icon: <FaChartBar />, label: 'Analytics' },
    ],
  },
  {
    title: 'Settings',
    items: [
      { to: '/provider/settings', icon: <FaCog />,  label: 'Settings & Hours' },
      { to: '/provider/leave',    icon: <FaPlaneDeparture />, label: 'Leave Management' },
    ],
  },
];

const TITLES = {
  '/provider':            'Provider Dashboard',
  '/provider/schedule':   'My Schedule',
  '/provider/analytics':  'Analytics',
  '/provider/settings':   'Settings',
  '/provider/leave':      'Leave Management',
};

export default function ProviderLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="app-wrapper">
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Sidebar navItems={PROVIDER_NAV} role="Provider" />
      </div>
      <div className="main-content">
        <Topbar
          title={TITLES[location.pathname] || 'Provider'}
          onMenuToggle={() => setSidebarOpen(p => !p)}
        />
        <div className="page-content fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
