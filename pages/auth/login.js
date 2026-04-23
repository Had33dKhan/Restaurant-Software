import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        router.push('/dashboard');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head><title>Login — RestoPOS</title></Head>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .login-root {
          min-height: 100vh;
          display: flex;
          font-family: 'DM Sans', sans-serif;
          background: #0f0d0b;
        }

        /* LEFT PANEL */
        .left-panel {
          flex: 1.1;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          overflow: hidden;
          background: #1a0a00;
        }

        .left-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 30% 40%, rgba(220,80,20,0.18) 0%, transparent 70%),
            radial-gradient(ellipse 60% 80% at 70% 80%, rgba(180,50,10,0.12) 0%, transparent 60%),
            linear-gradient(160deg, #1c0e05 0%, #0f0d0b 100%);
        }

        /* Decorative grid lines */
        .left-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(220,100,30,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220,100,30,0.06) 1px, transparent 1px);
          background-size: 48px 48px;
        }

        /* Big decorative fork & knife graphic */
        .utensil-graphic {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.04;
          font-size: 340px;
          line-height: 1;
          user-select: none;
          filter: blur(2px);
        }

        /* Amber glow orb */
        .glow-orb {
          position: absolute;
          top: 30%;
          left: 40%;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,130,40,0.22) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }

        .left-content {
          position: relative;
          z-index: 2;
          padding: 56px 52px;
        }

        .brand-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(220,100,30,0.25);
          border-radius: 100px;
          padding: 6px 16px 6px 8px;
          margin-bottom: 40px;
        }

        .brand-icon {
          width: 30px;
          height: 30px;
          background: linear-gradient(135deg, #f97316, #ea580c);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
        }

        .brand-name {
          font-family: 'Playfair Display', serif;
          font-size: 14px;
          font-weight: 600;
          color: rgba(255,255,255,0.85);
          letter-spacing: 0.5px;
        }

        .left-headline {
          font-family: 'Playfair Display', serif;
          font-size: 48px;
          font-weight: 700;
          line-height: 1.1;
          color: #fff;
          margin-bottom: 20px;
          letter-spacing: -0.5px;
        }

        .left-headline em {
          font-style: italic;
          color: #f97316;
        }

        .left-subtext {
          font-size: 14.5px;
          color: rgba(255,255,255,0.4);
          line-height: 1.7;
          max-width: 340px;
          font-weight: 300;
        }

        /* Feature pills */
        .feature-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 40px;
        }

        .pill {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 6px;
          padding: 7px 14px;
          font-size: 12px;
          color: rgba(255,255,255,0.5);
          font-weight: 500;
        }

        .pill-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #f97316;
          opacity: 0.8;
        }

        /* RIGHT PANEL */
        .right-panel {
          width: 440px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          position: relative;
          padding: 48px 44px;
        }

        /* Subtle top accent line */
        .right-panel::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #f97316, #ea580c, #fb923c);
        }

        .form-container {
          width: 100%;
        }

        .form-eyebrow {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #f97316;
          margin-bottom: 10px;
        }

        .form-title {
          font-family: 'Playfair Display', serif;
          font-size: 28px;
          font-weight: 700;
          color: #111;
          margin-bottom: 6px;
          letter-spacing: -0.3px;
        }

        .form-subtitle {
          font-size: 13.5px;
          color: #9ca3af;
          margin-bottom: 36px;
          font-weight: 400;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-label {
          display: block;
          font-size: 12.5px;
          font-weight: 600;
          color: #374151;
          margin-bottom: 8px;
          letter-spacing: 0.2px;
        }

        .form-input {
          width: 100%;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          padding: 13px 16px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #111;
          background: #fafafa;
          outline: none;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
        }

        .form-input:focus {
          border-color: #f97316;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(249,115,22,0.1);
        }

        .form-input::placeholder {
          color: #d1d5db;
        }

        .error-box {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #fff7f5;
          border: 1px solid #fecaca;
          border-left: 3px solid #ef4444;
          color: #b91c1c;
          padding: 11px 14px;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 20px;
        }

        .submit-btn {
          width: 100%;
          background: linear-gradient(135deg, #f97316, #ea580c);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 14px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          letter-spacing: 0.3px;
          margin-top: 8px;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          box-shadow: 0 4px 14px rgba(249,115,22,0.35);
          position: relative;
          overflow: hidden;
        }

        .submit-btn:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(249,115,22,0.45);
        }

        .submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .submit-btn:disabled {
          background: linear-gradient(135deg, #fdba74, #fb923c);
          cursor: not-allowed;
          box-shadow: none;
        }

        .divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 28px 0 22px;
          color: #e5e7eb;
          font-size: 11px;
          color: #d1d5db;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 500;
        }

        .divider::before, .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #f3f4f6;
        }

        .creds-box {
          background: #f9fafb;
          border: 1px dashed #e5e7eb;
          border-radius: 10px;
          padding: 14px 16px;
        }

        .creds-title {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #9ca3af;
          margin-bottom: 8px;
        }

        .creds-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12.5px;
          color: #6b7280;
          margin-bottom: 4px;
        }

        .creds-row:last-child { margin-bottom: 0; }

        .creds-val {
          font-family: 'Courier New', monospace;
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 4px;
          padding: 2px 8px;
          font-size: 12px;
          color: #374151;
        }

        .right-footer {
          position: absolute;
          bottom: 20px;
          left: 0; right: 0;
          text-align: center;
          font-size: 11px;
          color: #d1d5db;
        }

        @media (max-width: 768px) {
          .login-root { flex-direction: column; }
          .left-panel { min-height: 220px; flex: none; }
          .right-panel { width: 100%; padding: 36px 28px; }
          .left-headline { font-size: 32px; }
          .utensil-graphic { font-size: 200px; }
        }
      `}</style>

      <div className="login-root">
        {/* ── LEFT PANEL ── */}
        <div className="left-panel">
          <div className="left-bg" />
          <div className="left-grid" />
          <div className="glow-orb" />
          <div className="utensil-graphic">🍴</div>

          <div className="left-content">
            <div className="brand-badge">
              <div className="brand-icon">🍴</div>
              <span className="brand-name">RestoPOS</span>
            </div>

            <h1 className="left-headline">
              Every great<br />
              meal starts with<br />
              <em>great management.</em>
            </h1>

            <p className="left-subtext">
              A complete restaurant management platform — from orders and tables to inventory and reports, all in one elegant interface.
            </p>

            <div className="feature-pills">
              {['Order Management', 'Table Tracking', 'Live Analytics', 'Staff Scheduling', 'Inventory Control'].map(f => (
                <span className="pill" key={f}>
                  <span className="pill-dot" />
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="right-panel">
          <div className="form-container">
            <p className="form-eyebrow">Staff Portal</p>
            <h2 className="form-title">Welcome back</h2>
            <p className="form-subtitle">Sign in to access your restaurant dashboard</p>

            {error && (
              <div className="error-box">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="form-input"
                  placeholder="admin@restaurant.com"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="form-input"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="submit-btn"
              >
                {loading ? '⏳ Signing in...' : '🔐 Sign In'}
              </button>
            </form>

            <div className="divider">Default Credentials</div>

            <div className="creds-box">
              <p className="creds-title">Demo Access</p>
              <div className="creds-row">
                <span>Email</span>
                <span className="creds-val">admin@restaurant.com</span>
              </div>
              <div className="creds-row">
                <span>Password</span>
                <span className="creds-val">password</span>
              </div>
            </div>
          </div>

          <div className="right-footer">© 2025 RestoPOS · Restaurant Management System</div>
        </div>
      </div>
    </>
  );
}