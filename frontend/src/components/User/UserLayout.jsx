// src/components/User/UserLayout.js
import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../Common/Sidebar';
import Topbar  from '../Common/Topbar';

import { FaHome, FaCalendarPlus, FaCalendarAlt, FaSearch, FaUser } from 'react-icons/fa';

const USER_NAV = [
  {
    title: 'Main',
    items: [
      { to: '/dashboard',              end: true,  icon: <FaHome />, label: 'Dashboard' },
      { to: '/dashboard/book',                     icon: <FaCalendarPlus />, label: 'Book Appointment' },
      { to: '/dashboard/appointments',             icon: <FaCalendarAlt />, label: 'My Appointments' },
      { to: '/dashboard/providers',                icon: <FaSearch />, label: 'Find Providers' },
    ],
  },
  {
    title: 'Account',
    items: [
      { to: '/dashboard/profile', icon: <FaUser />, label: 'My Profile' },
    ],
  },
];

const PAGE_TITLES = {
  '/dashboard':              'Dashboard',
  '/dashboard/book':         'Book Appointment',
  '/dashboard/appointments': 'My Appointments',
  '/dashboard/providers':    'Find Providers',
  '/dashboard/profile':      'My Profile',
};

export default function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title    = PAGE_TITLES[location.pathname] || 'BookEase';

  return (
    <div className="app-wrapper">
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Sidebar navItems={USER_NAV} role="Patient" />
      </div>
      <div className="main-content">
        <Topbar
          title={title}
          onMenuToggle={() => setSidebarOpen(p => !p)}
        />
        <div className="page-content fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
