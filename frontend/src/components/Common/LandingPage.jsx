// src/components/Common/LandingPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FaHospital, FaStethoscope, FaCut, FaBuilding, FaGraduationCap, 
  FaUniversity, FaLandmark, FaIdCard, FaCity, FaRobot, FaBolt, 
  FaBell, FaChartBar, FaShieldAlt, FaCalendarAlt, FaCalendarCheck,
  FaArrowDown, FaCheckCircle, FaUserInjured, FaUserMd, FaUserCog,
  FaGithub, FaTwitter, FaLinkedin
} from 'react-icons/fa';

const features = [
  { icon: <FaRobot />, title: 'AI-Powered Scheduling', desc: 'IBM Granite model recommends optimal time slots and predicts waiting time automatically.' },
  { icon: <FaBolt />, title: 'Instant Booking', desc: 'Book appointments in seconds across hospitals, clinics, salons, government offices and more.' },
  { icon: <FaBell />, title: 'Smart Reminders', desc: 'Never miss an appointment with intelligent notifications sent at the right time.' },
  { icon: <FaChartBar />, title: 'Analytics Dashboard', desc: 'Providers get real-time analytics about their schedule, busiest hours, and patient trends.' },
  { icon: <FaShieldAlt />, title: 'Conflict Prevention', desc: 'AI automatically detects and prevents double bookings and scheduling conflicts.' },
  { icon: <FaCalendarAlt />, title: 'Calendar View', desc: 'Full calendar integration with week, month views and real-time schedule updates.' },
];

export default function LandingPage() {
  const { user } = useAuth();

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin')    return '/admin';
    if (user.role === 'provider') return '/provider';
    return '/dashboard';
  };

    <>
      <div className="landing-content" style={{ position: 'relative', zIndex: 10 }}>
        {/* ── Navigation ─────────────────────────────────────────── */}
        <nav className="fixed-top mt-4 px-4 d-flex justify-content-center w-100" style={{ zIndex: 1000 }}>
          <div className="glass-nav px-4 py-2 d-flex justify-content-between align-items-center w-100 max-w-7xl" style={{ maxWidth: '1200px' }}>
            <Link to="/" className="navbar-brand fw-bold fs-4 m-0 p-0 d-flex align-items-center gap-2 glow-text" style={{ textDecoration: 'none' }}>
              <FaCalendarCheck className="glow-orange" /> BookEase
            </Link>
            
            <div className="d-none d-lg-flex gap-4 fw-semibold" style={{ fontSize: '15px' }}>
              <a href="#features" className="text-white text-decoration-none" style={{ opacity: 0.8 }}>Features</a>
              <a href="#ai" className="text-white text-decoration-none" style={{ opacity: 0.8 }}>AI</a>
              <a href="#architecture" className="text-white text-decoration-none" style={{ opacity: 0.8 }}>Architecture</a>
              <a href="#api" className="text-white text-decoration-none" style={{ opacity: 0.8 }}>API</a>
            </div>

            <div className="d-flex gap-3 align-items-center">
              {user ? (
                <Link to={getDashboardLink()} className="btn-premium btn-sm px-4 py-2">Dashboard</Link>
              ) : (
                <>
                  <Link to="/login" className="text-white text-decoration-none fw-semibold" style={{ opacity: 0.9 }}>Sign In</Link>
                  <Link to="/register" className="btn-premium btn-sm px-4 py-2">Get Started</Link>
                </>
              )}
            </div>
          </div>
        </nav>

        {/* ── Hero Section ─────────────────────────────────────────── */}
        <section className="hero-section text-center">
          <div className="container animate-fade-up">
            <div className="d-inline-block px-3 py-1 rounded-pill mb-4" style={{ background: 'rgba(255, 107, 0, 0.1)', border: '1px solid rgba(255, 107, 0, 0.2)', color: '#FF6B00', fontSize: '14px', fontWeight: 600 }}>
              🚀 Powered by IBM watsonx.ai & Granite Model
            </div>
            <h1 className="hero-title">
              AI-Powered Smart<br />
              <span className="glow-orange">Appointment Scheduler</span>
            </h1>
            <p className="hero-subtitle delay-100">
              BookEase uses IBM Granite AI to recommend optimal slots, predict waiting times, and eliminate scheduling conflicts for both patients and providers.
            </p>
            <div className="d-flex gap-3 justify-content-center delay-200">
              <Link to="/register" className="btn-premium btn-lg">Book First Appointment</Link>
              <Link to="/register/provider" className="btn-premium-outline btn-lg">Register as Provider</Link>
            </div>
          </div>
          
          {/* Floating graphic elements */}
          <div className="position-absolute animate-float" style={{ right: '10%', top: '30%', width: '120px', height: '120px', background: 'radial-gradient(circle, rgba(255,107,0,0.4) 0%, transparent 70%)', filter: 'blur(20px)', zIndex: -1 }}></div>
          <div className="position-absolute animate-float-delayed" style={{ left: '15%', bottom: '20%', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(255,138,0,0.3) 0%, transparent 70%)', filter: 'blur(30px)', zIndex: -1 }}></div>
        </section>

        {/* ── Trusted Technologies ─────────────────────────────────────────── */}
        <section className="py-5 border-top border-bottom" style={{ borderColor: 'rgba(255,255,255,0.05) !important', background: 'rgba(0,0,0,0.3)' }}>
          <div className="container text-center">
            <p className="text-uppercase fw-bold mb-4" style={{ fontSize: '12px', letterSpacing: '2px', color: '#707070' }}>Built With Enterprise-Grade Technologies</p>
            <div className="tech-grid">
              <div className="tech-item">React 18</div>
              <div className="tech-item">Python</div>
              <div className="tech-item">Flask RESTful</div>
              <div className="tech-item glow-orange" style={{ border: '1px solid rgba(255,107,0,0.3)' }}>IBM watsonx.ai</div>
              <div className="tech-item">IBM Cloud</div>
              <div className="tech-item">JWT Security</div>
            </div>
          </div>
        </section>

        {/* ── AI Features ─────────────────────────────────────── */}
        <section id="features" className="py-5" style={{ padding: '100px 0' }}>
          <div className="container">
            <div className="text-center mb-5 animate-fade-up">
              <h2 className="mb-3">Intelligent Scheduling</h2>
              <p className="text-muted" style={{ maxWidth: '600px', margin: '0 auto' }}>A seamless booking experience backed by advanced predictive AI models.</p>
            </div>
            <div className="row g-4">
              {features.map((f, i) => (
                <div key={f.title} className={`col-md-6 col-lg-4 animate-fade-up delay-${(i%3 + 1)*100}`}>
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

        {/* ── Architecture ─────────────────────────────────────────── */}
        <section id="architecture" className="py-5" style={{ padding: '100px 0', background: 'rgba(0,0,0,0.4)' }}>
          <div className="container">
            <div className="text-center mb-5">
              <h2 className="mb-3">Premium Architecture</h2>
              <p className="text-muted">Built for scale, security, and lightning-fast performance.</p>
            </div>
            <div className="arch-flow">
              <div className="glass-panel arch-node">⚛️ React Frontend</div>
              <div className="arch-arrow"><FaArrowDown /></div>
              <div className="glass-panel arch-node">🐍 Flask API (RESTful)</div>
              <div className="arch-arrow"><FaArrowDown /></div>
              <div className="glass-panel arch-node glow-orange" style={{ borderColor: '#FF6B00', boxShadow: '0 0 30px rgba(255,107,0,0.2)' }}>
                🧠 IBM Granite AI Model
              </div>
              <div className="arch-arrow"><FaArrowDown /></div>
              <div className="glass-panel arch-node">☁️ IBM Cloud SQLite Database</div>
            </div>
          </div>
        </section>

        {/* ── User Roles ─────────────────────────────────────────── */}
        <section className="py-5" style={{ padding: '100px 0' }}>
          <div className="container">
            <div className="row g-4 justify-content-center text-center">
              {[
                { title: 'Patient / User', icon: <FaUserInjured />, desc: 'Book, manage, and get AI recommendations for appointments seamlessly.' },
                { title: 'Provider', icon: <FaUserMd />, desc: 'Manage schedules, breaks, and view real-time patient analytics.' },
                { title: 'Administrator', icon: <FaUserCog />, desc: 'System-wide monitoring, user management, and AI prompt adjustments.' }
              ].map((role, i) => (
                <div key={role.title} className="col-md-4">
                  <div className="glass-panel p-5 h-100 feature-card">
                    <div className="display-4 mb-4 glow-orange">{role.icon}</div>
                    <h3 className="h4 text-white mb-3">{role.title}</h3>
                    <p className="text-muted m-0">{role.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Statistics ─────────────────────────────────────────── */}
        <section className="py-5 border-top border-bottom" style={{ borderColor: 'rgba(255,255,255,0.05) !important', background: 'rgba(255,107,0,0.02)' }}>
          <div className="container">
            <div className="row text-center g-4">
              <div className="col-6 col-md-3">
                <div className="stat-number">10+</div>
                <div className="stat-label">Categories</div>
              </div>
              <div className="col-6 col-md-3">
                <div className="stat-number">5</div>
                <div className="stat-label">AI Features</div>
              </div>
              <div className="col-6 col-md-3">
                <div className="stat-number">3</div>
                <div className="stat-label">User Roles</div>
              </div>
              <div className="col-6 col-md-3">
                <div className="stat-number">100%</div>
                <div className="stat-label">Cloud Ready</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── API Section ─────────────────────────────────────────── */}
        <section id="api" className="py-5" style={{ padding: '100px 0' }}>
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-5 mb-5 mb-lg-0">
                <h2 className="mb-4">Developer-First API</h2>
                <p className="text-muted mb-4 fs-5">
                  Integrate BookEase into your existing systems with our clean, secure, and predictable RESTful API endpoints.
                </p>
                <Link to="/login" className="btn-premium-outline">View API Docs</Link>
              </div>
              <div className="col-lg-7">
                <div className="code-editor">
                  <div className="code-header">
                    <div className="code-dot dot-r"></div>
                    <div className="code-dot dot-y"></div>
                    <div className="code-dot dot-g"></div>
                    <span className="ms-2 text-muted" style={{ fontSize: '12px', fontFamily: 'Inter' }}>api/endpoints.js</span>
                  </div>
                  <div className="code-body">
                    <div><span className="code-comment">// AI Endpoints</span></div>
                    <div><span className="code-keyword">POST</span> <span className="code-string">/api/ai/recommend-slot</span></div>
                    <div><span className="code-keyword">POST</span> <span className="code-string">/api/ai/predict-wait-time</span></div>
                    <div><span className="code-keyword">POST</span> <span className="code-string">/api/ai/check-conflict</span></div>
                    <br/>
                    <div><span className="code-comment">// Booking Endpoints</span></div>
                    <div><span className="code-keyword">POST</span> <span className="code-string">/api/appointments</span></div>
                    <div><span className="code-keyword">GET</span>  <span className="code-string">/api/appointments/me</span></div>
                    <div><span className="code-keyword">PUT</span>  <span className="code-string">/api/appointments/:id/status</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Security Section ─────────────────────────────────────────── */}
        <section className="py-5" style={{ padding: '100px 0', background: 'rgba(0,0,0,0.4)' }}>
          <div className="container text-center mb-5">
            <h2 className="mb-3">Enterprise Security</h2>
            <p className="text-muted">Your data is encrypted, validated, and strictly access-controlled.</p>
          </div>
          <div className="timeline">
            {[
              { t: 'JWT Authentication', d: 'Stateless, secure token-based auth for all sessions.' },
              { t: 'Role-Based Access Control', d: 'Strict boundaries between patients, providers, and admins.' },
              { t: 'Data Validation', d: 'Comprehensive input sanitization and schema validation on every request.' },
              { t: 'IBM Cloud Ready', d: 'Deployed securely on robust IBM cloud infrastructure.' },
            ].map((item, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-dot"></div>
                <h4 className="text-white mb-2">{item.t}</h4>
                <p className="text-muted m-0">{item.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Footer ─────────────────────────────────────────── */}
        <footer className="pt-5 pb-4 mt-5" style={{ background: '#050505', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="container">
            <div className="row gy-4 mb-5">
              <div className="col-lg-4">
                <div className="fs-3 fw-bold glow-text mb-3 d-flex align-items-center gap-2">
                  <FaCalendarCheck className="glow-orange" /> BookEase
                </div>
                <p className="text-muted" style={{ fontSize: '14px', maxWidth: '300px' }}>
                  The premier AI-powered scheduling platform designed for modern enterprises and healthcare providers.
                </p>
              </div>
              <div className="col-6 col-lg-2">
                <h5 className="text-white mb-4 fs-6">Product</h5>
                <ul className="list-unstyled d-flex flex-column gap-2 text-muted" style={{ fontSize: '14px' }}>
                  <li><a href="#" className="text-muted text-decoration-none">Features</a></li>
                  <li><a href="#" className="text-muted text-decoration-none">Pricing</a></li>
                  <li><a href="#" className="text-muted text-decoration-none">Security</a></li>
                </ul>
              </div>
              <div className="col-6 col-lg-2">
                <h5 className="text-white mb-4 fs-6">Resources</h5>
                <ul className="list-unstyled d-flex flex-column gap-2 text-muted" style={{ fontSize: '14px' }}>
                  <li><a href="#" className="text-muted text-decoration-none">Documentation</a></li>
                  <li><a href="#" className="text-muted text-decoration-none">API Reference</a></li>
                  <li><a href="#" className="text-muted text-decoration-none">IBM Cloud</a></li>
                </ul>
              </div>
              <div className="col-lg-4">
                <h5 className="text-white mb-4 fs-6">Subscribe</h5>
                <p className="text-muted" style={{ fontSize: '14px' }}>Get the latest updates on BookEase AI.</p>
                <div className="d-flex gap-2">
                  <input type="email" className="form-control bg-dark border-secondary text-white" placeholder="Enter your email" style={{ background: 'rgba(255,255,255,0.05)' }} />
                  <button className="btn-premium px-4">Subscribe</button>
                </div>
              </div>
            </div>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-4 border-top" style={{ borderColor: 'rgba(255,255,255,0.05) !important' }}>
              <p className="text-muted m-0" style={{ fontSize: '13px' }}>
                &copy; {new Date().getFullYear()} BookEase. Powered by IBM watsonx.ai.
              </p>
              <div className="d-flex gap-3 mt-3 mt-md-0 fs-5">
                <a href="#" className="text-muted text-decoration-none"><FaGithub /></a>
                <a href="#" className="text-muted text-decoration-none"><FaTwitter /></a>
                <a href="#" className="text-muted text-decoration-none"><FaLinkedin /></a>
              </div>
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}
