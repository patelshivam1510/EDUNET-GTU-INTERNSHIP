// src/components/Common/LandingPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaHospital, FaStethoscope, FaCut, FaBuilding, FaGraduationCap,
  FaUniversity, FaLandmark, FaIdCard, FaCity, FaRobot, FaBolt,
  FaBell, FaChartBar, FaShieldAlt, FaCalendarAlt, FaCalendarCheck,
  FaArrowDown, FaCheckCircle, FaUserInjured, FaUserMd, FaUserCog,
  FaGithub, FaTwitter, FaLinkedin, FaBars, FaTimes, FaArrowRight,
  FaClock, FaStar, FaMapMarkerAlt, FaSearch, FaHandshake,
  FaPassport, FaMoneyCheckAlt, FaTooth, FaEye, FaBaby, FaDog,
  FaBriefcaseMedical, FaHeartbeat, FaQuoteLeft, FaChevronRight,
  FaPlay, FaCheck
} from 'react-icons/fa';

// ─── Data ─────────────────────────────────────────────────────

const features = [
  { icon: <FaRobot />, title: 'AI-Powered Scheduling', desc: 'IBM Granite model recommends optimal time slots and predicts waiting time automatically.' },
  { icon: <FaBolt />, title: 'Instant Booking', desc: 'Book appointments in seconds across hospitals, clinics, salons, government offices and more.' },
  { icon: <FaBell />, title: 'Smart Reminders', desc: 'Never miss an appointment with intelligent notifications sent at the right time.' },
  { icon: <FaChartBar />, title: 'Analytics Dashboard', desc: 'Providers get real-time analytics about their schedule, busiest hours, and patient trends.' },
  { icon: <FaShieldAlt />, title: 'Conflict Prevention', desc: 'AI automatically detects and prevents double bookings and scheduling conflicts.' },
  { icon: <FaCalendarAlt />, title: 'Calendar View', desc: 'Full calendar integration with week, month views and real-time schedule updates.' },
];

const categories = [
  { icon: <FaHospital />,         title: 'Hospitals',           desc: 'OPD appointments, specialist visits, lab tests & health checkups', color: '#ef4444' },
  { icon: <FaStethoscope />,      title: 'Clinics',             desc: 'General physicians, pediatricians, dermatologists & more', color: '#10b981' },
  { icon: <FaCut />,              title: 'Salons & Spas',       desc: 'Haircuts, facials, massages, manicures & beauty treatments', color: '#f59e0b' },
  { icon: <FaMoneyCheckAlt />,    title: 'Banks',               desc: 'Account opening, loan consultations, locker access & KYC updates', color: '#3b82f6' },
  { icon: <FaLandmark />,         title: 'Government Offices',  desc: 'Document submissions, license renewals & public service appointments', color: '#8b5cf6' },
  { icon: <FaGraduationCap />,    title: 'Colleges & Universities', desc: 'Admissions, counseling sessions, faculty meetings & academic advising', color: '#06b6d4' },
  { icon: <FaPassport />,         title: 'Passport Offices',    desc: 'Passport applications, renewals, police verification scheduling', color: '#ec4899' },
  { icon: <FaCity />,             title: 'Municipal Offices',   desc: 'Property registrations, building permits & civic service bookings', color: '#f97316' },
  { icon: <FaTooth />,            title: 'Dental Clinics',      desc: 'Cleanings, root canals, braces consultations & dental surgeries', color: '#14b8a6' },
  { icon: <FaEye />,              title: 'Eye Care Centers',    desc: 'Vision tests, cataract consultations, LASIK & frame fittings', color: '#6366f1' },
  { icon: <FaBriefcaseMedical />, title: 'Diagnostic Labs',     desc: 'Blood tests, MRI/CT scans, X-rays & pathology reports', color: '#e11d48' },
  { icon: <FaDog />,              title: 'Veterinary Clinics',  desc: 'Pet vaccinations, health checkups, grooming & emergency care', color: '#84cc16' },
];

const howItWorks = [
  { step: '01', title: 'Search & Discover', desc: 'Find the right service provider from hospitals, banks, salons and more — filtered by location, rating, and specialty.', icon: <FaSearch /> },
  { step: '02', title: 'Pick a Smart Slot', desc: 'Our AI analyzes provider schedules, your preferences, and crowd patterns to recommend the perfect time.', icon: <FaClock /> },
  { step: '03', title: 'Confirm & Get Notified', desc: 'Book instantly with one click. Receive confirmation, QR code, and smart reminders before your appointment.', icon: <FaCheckCircle /> },
  { step: '04', title: 'Track & Manage', desc: 'View live wait times, reschedule with AI suggestions, rate providers, and keep a full appointment history.', icon: <FaCalendarCheck /> },
];

const testimonials = [
  { name: 'Dr. Priya Sharma', role: 'Cardiologist, City Hospital', text: 'BookEase transformed how we manage patient flow. The AI predictions reduced our average wait time by 40%. Truly game-changing.', rating: 5 },
  { name: 'Rahul Mehta', role: 'Branch Manager, SBI', text: 'Our branch no longer has chaotic queues. Customers book their time, and our staff is better prepared. A must-have for any bank.', rating: 5 },
  { name: 'Anita Verma', role: 'Salon Owner, GlamStudio', text: 'I can see my entire week at a glance, manage breaks, and my clients love the instant booking. My revenue increased 25% in 3 months.', rating: 5 },
];

const navLinks = [
  { id: 'features', label: 'Features' },
  { id: 'services', label: 'Services' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'testimonials', label: 'Testimonials' },
];

// ─── Animated Counter Hook ────────────────────────────────────

function useCountUp(target, duration = 2000, startOnView = true) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (!startOnView) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const numTarget = parseInt(target) || 0;
          const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * numTarget));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration, startOnView]);

  return { count, ref };
}

// ─── CounterCard Component ────────────────────────────────────

function CounterCard({ value, suffix = '', label }) {
  const numericPart = parseInt(value) || 0;
  const { count, ref } = useCountUp(numericPart, 2000);
  return (
    <div ref={ref} className="col-6 col-md-3">
      <div className="stat-number">{count}{suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────

export default function LandingPage() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin')    return '/admin';
    if (user.role === 'provider') return '/provider';
    return '/dashboard';
  };

  // Scroll listener for navbar background + active section tracking
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);

      const sections = navLinks.map(l => l.id);
      let current = '';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 150) current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth scroll handler
  const scrollTo = useCallback((e, id) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const offset = 100;
      const y = el.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  return (
    <>
      <div className="landing-content" style={{ position: 'relative', zIndex: 10 }}>

        {/* ── Navigation ─────────────────────────────────────────── */}
        <nav className={`landing-nav ${scrolled ? 'nav-scrolled' : ''}`}>
          <div className="nav-inner">
            <Link to="/" className="nav-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <FaCalendarCheck className="nav-brand-icon" /> BookEase
            </Link>

            {/* Desktop Links */}
            <div className="nav-links-desktop">
              {navLinks.map(link => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className={`nav-link-item ${activeSection === link.id ? 'active' : ''}`}
                  onClick={(e) => scrollTo(e, link.id)}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Auth Buttons + Hamburger */}
            <div className="nav-actions">
              {user ? (
                <Link to={getDashboardLink()} className="btn-premium btn-sm px-4 py-2">Dashboard</Link>
              ) : (
                <>
                  <Link to="/login" className="nav-signin">Sign In</Link>
                  <Link to="/register" className="btn-premium btn-sm px-4 py-2">Get Started</Link>
                </>
              )}
              <button className="hamburger-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
                {mobileMenuOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
            {navLinks.map(link => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`mobile-link ${activeSection === link.id ? 'active' : ''}`}
                onClick={(e) => scrollTo(e, link.id)}
              >
                {link.label}
              </a>
            ))}
            <div className="mobile-menu-divider" />
            {!user && (
              <>
                <Link to="/login" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
                <Link to="/register" className="btn-premium w-100 mt-2" onClick={() => setMobileMenuOpen(false)}>Get Started Free</Link>
              </>
            )}
          </div>
        </nav>

        {/* ── Hero Section ─────────────────────────────────────────── */}
        <section className="hero-section text-center">
          <div className="container animate-fade-up">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              Powered by IBM watsonx.ai &amp; Granite Model
            </div>
            <h1 className="hero-title">
              AI-Powered Smart<br />
              <span className="hero-title-gradient">Appointment Scheduler</span>
            </h1>
            <p className="hero-subtitle delay-100">
              BookEase uses IBM Granite AI to recommend optimal slots, predict waiting times,
              and eliminate scheduling conflicts — across hospitals, banks, salons, government offices and more.
            </p>
            <div className="hero-actions delay-200">
              <Link to="/register" className="btn-premium btn-lg hero-btn-primary">
                <FaCalendarCheck /> Book First Appointment
              </Link>
              <Link to="/register/provider" className="btn-premium-outline btn-lg hero-btn-secondary">
                Register as Provider <FaArrowRight />
              </Link>
            </div>

            {/* Trusted count */}
            <div className="hero-trust delay-300">
              <div className="hero-avatars">
                {['🧑‍⚕️','👩‍💼','👨‍🔬','👩‍🏫','👨‍💻'].map((e, i) => (
                  <span key={i} className="hero-avatar">{e}</span>
                ))}
              </div>
              <span className="hero-trust-text">
                <strong>2,500+</strong> providers already on BookEase
              </span>
            </div>
          </div>

          {/* Ambient blobs */}
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
          <div className="hero-blob hero-blob-3" />
        </section>

        {/* ── Tech Ribbon ─────────────────────────────────────────── */}
        <section className="tech-ribbon">
          <div className="container text-center">
            <p className="tech-ribbon-label">Built With Enterprise-Grade Technologies</p>
            <div className="tech-grid">
              {['React 18', 'Python Flask', 'IBM watsonx.ai', 'IBM Cloud', 'JWT Auth', 'SQLite', 'REST API', 'Docker'].map((t, i) => (
                <div key={t} className={`tech-item ${t === 'IBM watsonx.ai' ? 'tech-item-highlight' : ''}`}>{t}</div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────────── */}
        <section id="features" className="section-spacing">
          <div className="container">
            <div className="section-header animate-fade-up">
              <span className="section-tag">Features</span>
              <h2 className="section-title">Intelligent Scheduling</h2>
              <p className="section-desc">A seamless booking experience backed by advanced predictive AI models.</p>
            </div>
            <div className="row g-4">
              {features.map((f, i) => (
                <div key={f.title} className={`col-md-6 col-lg-4 animate-fade-up delay-${(i % 3 + 1) * 100}`}>
                  <div className="glass-panel feature-card">
                    <div className="feature-icon-wrapper">{f.icon}</div>
                    <h4 className="mb-3 text-white fw-bold">{f.title}</h4>
                    <p style={{ color: '#B8B8B8', fontSize: '15px', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Service Categories ─────────────────────────────────── */}
        <section id="services" className="section-spacing section-dark">
          <div className="container">
            <div className="section-header animate-fade-up">
              <span className="section-tag">Services</span>
              <h2 className="section-title">Book Across 12+ Categories</h2>
              <p className="section-desc">From healthcare to government offices — one platform for all your appointment needs.</p>
            </div>
            <div className="categories-grid">
              {categories.map((cat, i) => (
                <Link to="/register" key={cat.title} className={`category-card animate-fade-up delay-${(i % 4 + 1) * 100}`}>
                  <div className="category-icon" style={{ background: `${cat.color}15`, color: cat.color, borderColor: `${cat.color}30` }}>
                    {cat.icon}
                  </div>
                  <h5 className="category-title">{cat.title}</h5>
                  <p className="category-desc">{cat.desc}</p>
                  <span className="category-cta" style={{ color: cat.color }}>
                    Book Now <FaChevronRight style={{ fontSize: '10px' }} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── How It Works ─────────────────────────────────────── */}
        <section id="how-it-works" className="section-spacing">
          <div className="container">
            <div className="section-header animate-fade-up">
              <span className="section-tag">Process</span>
              <h2 className="section-title">How It Works</h2>
              <p className="section-desc">Four simple steps from searching to managing your appointments.</p>
            </div>
            <div className="hiw-grid">
              {howItWorks.map((item, i) => (
                <div key={item.step} className={`hiw-card animate-fade-up delay-${(i + 1) * 100}`}>
                  <div className="hiw-step">{item.step}</div>
                  <div className="hiw-icon-wrap">{item.icon}</div>
                  <h4 className="hiw-title">{item.title}</h4>
                  <p className="hiw-desc">{item.desc}</p>
                  {i < howItWorks.length - 1 && <div className="hiw-connector" />}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── User Roles ─────────────────────────────────────────── */}
        <section className="section-spacing section-dark">
          <div className="container">
            <div className="section-header animate-fade-up">
              <span className="section-tag">Roles</span>
              <h2 className="section-title">Built for Everyone</h2>
              <p className="section-desc">Whether you're booking or providing — BookEase has you covered.</p>
            </div>
            <div className="row g-4 justify-content-center text-center">
              {[
                { title: 'Patient / User',   icon: <FaUserInjured />, desc: 'Search providers, book with AI recommendations, track appointments, view wait times & submit reviews.', features: ['AI slot suggestions', 'QR code check-in', 'Appointment history'] },
                { title: 'Service Provider',  icon: <FaUserMd />,     desc: 'Manage schedules, breaks, approve/reject bookings, view analytics, and grow your practice.', features: ['Weekly calendar', 'Real-time analytics', 'Leave management'] },
                { title: 'Administrator',     icon: <FaUserCog />,    desc: 'Full system control — manage users, providers, categories, AI settings and global configurations.', features: ['User management', 'AI prompt tuning', 'Global dashboard'] },
              ].map((role) => (
                <div key={role.title} className="col-md-4">
                  <div className="glass-panel role-card">
                    <div className="role-icon">{role.icon}</div>
                    <h3 className="role-title">{role.title}</h3>
                    <p className="role-desc">{role.desc}</p>
                    <ul className="role-features">
                      {role.features.map(f => (
                        <li key={f}><FaCheck className="role-check" /> {f}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Statistics ─────────────────────────────────────────── */}
        <section className="stats-section">
          <div className="container">
            <div className="row text-center g-4">
              <CounterCard value="12" suffix="+" label="Service Categories" />
              <CounterCard value="5" suffix="" label="AI Features" />
              <CounterCard value="30" suffix="+" label="API Endpoints" />
              <CounterCard value="100" suffix="%" label="Cloud Ready" />
            </div>
          </div>
        </section>

        {/* ── Architecture ─────────────────────────────────────────── */}
        <section id="architecture" className="section-spacing">
          <div className="container">
            <div className="section-header animate-fade-up">
              <span className="section-tag">Architecture</span>
              <h2 className="section-title">Premium Architecture</h2>
              <p className="section-desc">Built for scale, security, and lightning-fast performance.</p>
            </div>
            <div className="arch-visual">
              <div className="arch-row">
                <div className="glass-panel arch-box arch-frontend">
                  <span className="arch-emoji">⚛️</span>
                  <span className="arch-box-title">React Frontend</span>
                  <span className="arch-box-sub">Components, Routing, State</span>
                </div>
              </div>
              <div className="arch-connector-line" />
              <div className="arch-row">
                <div className="glass-panel arch-box arch-api">
                  <span className="arch-emoji">🐍</span>
                  <span className="arch-box-title">Flask REST API</span>
                  <span className="arch-box-sub">JWT Auth, Routes, Middleware</span>
                </div>
              </div>
              <div className="arch-connector-split">
                <div className="arch-split-line arch-split-left" />
                <div className="arch-split-line arch-split-right" />
              </div>
              <div className="arch-row arch-row-duo">
                <div className="glass-panel arch-box arch-ai">
                  <span className="arch-emoji">🧠</span>
                  <span className="arch-box-title">IBM Granite AI</span>
                  <span className="arch-box-sub">Recommendations, Predictions</span>
                </div>
                <div className="glass-panel arch-box arch-db">
                  <span className="arch-emoji">☁️</span>
                  <span className="arch-box-title">SQLite Database</span>
                  <span className="arch-box-sub">Users, Appointments, Providers</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── API Preview ──────────────────────────────────────────── */}
        <section className="section-spacing section-dark">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-5 mb-5 mb-lg-0">
                <span className="section-tag">API</span>
                <h2 className="section-title text-start mt-3">Developer-First API</h2>
                <p className="text-muted mb-4 fs-5">
                  Integrate BookEase into your existing systems with our clean, secure, and predictable RESTful API — 30+ endpoints covering auth, bookings, AI, and admin.
                </p>
                <div className="api-highlights">
                  {['JWT Authentication', 'Role-based access control', 'AI slot recommendation', 'Real-time analytics'].map(h => (
                    <div key={h} className="api-highlight-item">
                      <FaCheck className="api-check" /> {h}
                    </div>
                  ))}
                </div>
                <Link to="/login" className="btn-premium-outline mt-4">Explore API Docs <FaArrowRight /></Link>
              </div>
              <div className="col-lg-7">
                <div className="code-editor">
                  <div className="code-header">
                    <div className="code-dot dot-r" />
                    <div className="code-dot dot-y" />
                    <div className="code-dot dot-g" />
                    <span className="ms-2 text-muted" style={{ fontSize: '12px' }}>api/endpoints.js</span>
                  </div>
                  <div className="code-body">
                    <div><span className="code-comment">{'// AI-Powered Endpoints'}</span></div>
                    <div><span className="code-keyword">POST</span> <span className="code-string">/api/ai/recommend-slot</span></div>
                    <div><span className="code-keyword">POST</span> <span className="code-string">/api/ai/predict-wait-time</span></div>
                    <div><span className="code-keyword">POST</span> <span className="code-string">/api/ai/check-conflict</span></div>
                    <br/>
                    <div><span className="code-comment">{'// Appointment Management'}</span></div>
                    <div><span className="code-keyword">POST</span> <span className="code-string">/api/appointments</span></div>
                    <div><span className="code-keyword">GET </span> <span className="code-string">/api/appointments/my</span></div>
                    <div><span className="code-keyword">PUT </span> <span className="code-string">/api/appointments/:id/reschedule</span></div>
                    <br/>
                    <div><span className="code-comment">{'// Provider Analytics'}</span></div>
                    <div><span className="code-keyword">GET </span> <span className="code-string">/api/providers/me/analytics</span></div>
                    <div><span className="code-keyword">GET </span> <span className="code-string">/api/providers/me/schedule</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Testimonials ─────────────────────────────────────────── */}
        <section id="testimonials" className="section-spacing">
          <div className="container">
            <div className="section-header animate-fade-up">
              <span className="section-tag">Testimonials</span>
              <h2 className="section-title">Loved by Providers</h2>
              <p className="section-desc">See what real professionals say about BookEase.</p>
            </div>
            <div className="row g-4">
              {testimonials.map((t, i) => (
                <div key={t.name} className={`col-md-4 animate-fade-up delay-${(i + 1) * 100}`}>
                  <div className="glass-panel testimonial-card">
                    <FaQuoteLeft className="testimonial-quote-icon" />
                    <p className="testimonial-text">{t.text}</p>
                    <div className="testimonial-stars">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <FaStar key={j} className="testimonial-star" />
                      ))}
                    </div>
                    <div className="testimonial-author">
                      <div className="testimonial-avatar">{t.name.charAt(0)}</div>
                      <div>
                        <div className="testimonial-name">{t.name}</div>
                        <div className="testimonial-role">{t.role}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Security Timeline ─────────────────────────────────── */}
        <section className="section-spacing section-dark">
          <div className="container">
            <div className="section-header animate-fade-up">
              <span className="section-tag">Security</span>
              <h2 className="section-title">Enterprise Security</h2>
              <p className="section-desc">Your data is encrypted, validated, and strictly access-controlled.</p>
            </div>
            <div className="timeline">
              {[
                { t: 'JWT Authentication', d: 'Stateless, secure token-based auth for all sessions.' },
                { t: 'Role-Based Access Control', d: 'Strict boundaries between patients, providers, and admins.' },
                { t: 'Data Validation', d: 'Comprehensive input sanitization and schema validation on every request.' },
                { t: 'IBM Cloud Ready', d: 'Deployed securely on IBM Code Engine with container isolation.' },
              ].map((item, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" />
                  <h4 className="text-white mb-2">{item.t}</h4>
                  <p className="text-muted m-0">{item.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA Section ─────────────────────────────────────────── */}
        <section className="cta-section">
          <div className="container text-center">
            <h2 className="cta-title animate-fade-up">Ready to Transform Your Scheduling?</h2>
            <p className="cta-desc animate-fade-up delay-100">
              Join thousands of providers and patients who trust BookEase for smart, AI-powered appointment management.
            </p>
            <div className="cta-actions animate-fade-up delay-200">
              <Link to="/register" className="btn-premium btn-lg cta-btn">
                <FaCalendarCheck /> Start Booking Free
              </Link>
              <Link to="/register/provider" className="btn-premium-outline btn-lg">
                <FaHandshake /> Join as Provider
              </Link>
            </div>
          </div>
          <div className="cta-glow" />
        </section>

        {/* ── Footer ─────────────────────────────────────────── */}
        <footer className="landing-footer">
          <div className="container">
            <div className="row gy-4 mb-5">
              <div className="col-lg-4">
                <div className="footer-brand">
                  <FaCalendarCheck className="glow-orange" /> BookEase
                </div>
                <p className="footer-desc">
                  The premier AI-powered scheduling platform designed for modern enterprises, healthcare providers, and service businesses.
                </p>
              </div>
              <div className="col-6 col-lg-2">
                <h5 className="footer-heading">Product</h5>
                <ul className="footer-links">
                  <li><a href="#features" onClick={(e) => scrollTo(e, 'features')}>Features</a></li>
                  <li><a href="#services" onClick={(e) => scrollTo(e, 'services')}>Services</a></li>
                  <li><a href="#architecture" onClick={(e) => scrollTo(e, 'architecture')}>Architecture</a></li>
                </ul>
              </div>
              <div className="col-6 col-lg-2">
                <h5 className="footer-heading">Resources</h5>
                <ul className="footer-links">
                  <li><a href="#how-it-works" onClick={(e) => scrollTo(e, 'how-it-works')}>How It Works</a></li>
                  <li><a href="#testimonials" onClick={(e) => scrollTo(e, 'testimonials')}>Testimonials</a></li>
                  <li><a href="#">IBM Cloud</a></li>
                </ul>
              </div>
              <div className="col-lg-4">
                <h5 className="footer-heading">Stay Updated</h5>
                <p className="text-muted" style={{ fontSize: '14px' }}>Get the latest updates on BookEase AI features.</p>
                <div className="footer-subscribe">
                  <input type="email" className="form-control" placeholder="Enter your email" />
                  <button className="btn-premium px-4">Subscribe</button>
                </div>
              </div>
            </div>
            <div className="footer-bottom">
              <p className="footer-copy">
                &copy; {new Date().getFullYear()} BookEase. Powered by IBM watsonx.ai.
              </p>
              <div className="footer-socials">
                <a href="#" aria-label="GitHub"><FaGithub /></a>
                <a href="#" aria-label="Twitter"><FaTwitter /></a>
                <a href="#" aria-label="LinkedIn"><FaLinkedin /></a>
              </div>
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}
