import { useState } from 'react';
import './styles.css';

// ============================================
// CONFIGURATION — n8n Webhook URLs
// ============================================
const FORGOT_PASSWORD_WEBHOOK = 'http://localhost:5678/webhook-test/forgot-password';
const VERIFY_OTP_WEBHOOK = 'http://localhost:5678/webhook-test/verify-otp';

function App() {
  // --- State ---
  const [view, setView] = useState('login');          // 'login' | 'forgot' | 'otp' | 'dashboard'
  const [otp, setOtp] = useState('');
  const [loginEmail, setLoginEmail] = useState('');   // Email for login
  const [loginPassword, setLoginPassword] = useState(''); // Password for login
  const [forgotEmail, setForgotEmail] = useState(''); // Email for forgot password flow
  const [loading, setLoading] = useState(false);      // Loading state for buttons
  const [error, setError] = useState('');             // Error messages
  const [success, setSuccess] = useState('');         // Success messages

  // ============================================
  // LOGIN FLOW (Mock Implementation)
  // ============================================
  function handleLoginSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!loginEmail || !loginPassword) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    // Simulate API request to log in
    setTimeout(() => {
      setLoading(false);
      setView('dashboard');
    }, 1200);
  }

  // ============================================
  // STEP 1 — Send the forgot password email
  // POST { email } to the n8n forgot-password webhook
  // ============================================
  async function handleForgotPassword(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic email validation
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(FORGOT_PASSWORD_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      // Success — move to the "otp" view
      setView('otp');
    } catch (err) {
      console.error('Forgot password error:', err);
      setError('Something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
  }

  // ============================================
  // STEP 2 — Verify the OTP & redirect to Dashboard
  // ============================================
  const verifyOtp = async () => {
    const email = forgotEmail;
    try {
      const response = await fetch(
        "http://localhost:5678/webhook-test/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            otp,
          }),
        }
      );

      const data = await response.json();

      console.log(data);

      if (data.success) {
        alert("Password reset successful. Check your email.");
        setView('login');
      } else {
        alert(data.message || "Invalid OTP");
      }
    } catch (error) {
      console.error(error);
      alert("Connection error");
    }
  };

  // ============================================
  // Reset everything back to the initial login page
  // ============================================
  function handleBackToLogin() {
    setView('login');
    setForgotEmail('');
    setOtp('');
    setError('');
    setSuccess('');
  }

  // ============================================
  // Switch to the Forgot Password Form view
  // ============================================
  function handleGoToForgot() {
    setView('forgot');
    setError('');
    setSuccess('');
  }

  function handleLogout() {
    setView('login');
    setLoginEmail('');
    setLoginPassword('');
    setError('');
    setSuccess('');
  }

  // ============================================
  // RENDER — Choose which UI to display based on `view`
  // ============================================
  return (
    <>
      {/* Animated background orbs */}
      <div className="background-effects">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <main className="page-container">
        <div className="card">

          {/* ---------- VIEW: Login Page ---------- */}
          {view === 'login' && (
            <>
              <header className="card-header">
                <div className="card-icon">👤</div>
                <h1 className="card-title">Welcome Back</h1>
                <p className="card-subtitle">
                  Enter your credentials to access your account.
                </p>
              </header>

              {/* Success alert */}
              {success && (
                <div className="alert alert-success" id="success-alert">
                  <span className="alert-icon">✨</span>
                  {success}
                </div>
              )}

              {/* Error alert */}
              {error && (
                <div className="alert alert-error" id="error-alert">
                  <span className="alert-icon">⚠️</span>
                  {error}
                </div>
              )}

              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label htmlFor="login-email" className="form-label">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    className="form-input"
                    type="email"
                    placeholder="you@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    disabled={loading}
                    autoFocus
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="login-password" className="form-label">
                    Password
                  </label>
                  <input
                    id="login-password"
                    className="form-input"
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div className="form-row">
                  <label className="checkbox-container">
                    <input type="checkbox" disabled={loading} />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    className="forgot-link-btn"
                    onClick={handleGoToForgot}
                    disabled={loading}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  id="login-btn"
                  className="btn-primary"
                  type="submit"
                  disabled={loading}
                >
                  <span className="btn-content">
                    {loading && <span className="spinner" />}
                    {loading ? 'Logging in…' : 'Log In'}
                  </span>
                </button>
              </form>
            </>
          )}

          {/* ---------- VIEW: Forgot Password Form ---------- */}
          {view === 'forgot' && (
            <>
              <header className="card-header">
                <div className="card-icon">🔐</div>
                <h1 className="card-title">Forgot Password?</h1>
                <p className="card-subtitle">
                  No worries! Enter your email and we'll send you
                  an OTP code to reset your password.
                </p>
              </header>

              {/* Error alert */}
              {error && (
                <div className="alert alert-error" id="error-alert">
                  <span className="alert-icon">⚠️</span>
                  {error}
                </div>
              )}

              <form onSubmit={handleForgotPassword}>
                <div className="form-group">
                  <label htmlFor="forgot-email" className="form-label">
                    Email Address
                  </label>
                  <input
                    id="forgot-email"
                    className="form-input"
                    type="email"
                    placeholder="you@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    disabled={loading}
                    autoFocus
                    required
                  />
                </div>

                <button
                  id="send-auth-btn"
                  className="btn-primary"
                  type="submit"
                  disabled={loading}
                >
                  <span className="btn-content">
                    {loading && <span className="spinner" />}
                    {loading ? 'Sending…' : 'Send OTP'}
                  </span>
                </button>
              </form>

              <div className="divider" />
              <button
                id="back-to-login-btn"
                className="back-link"
                onClick={handleBackToLogin}
                disabled={loading}
              >
                ← Back to Login
              </button>
            </>
          )}

          {/* ---------- VIEW: OTP Verification ---------- */}
          {view === 'otp' && (
            <>
              <header className="card-header">
                <div className="card-icon">📧</div>
                <h1 className="card-title">Verify OTP</h1>
                <p className="card-subtitle">
                  Enter the OTP sent to your email.
                </p>
              </header>

              {error && (
                <div className="alert alert-error">
                  {error}
                </div>
              )}

              <div className="form-group">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>

              <button
                className="btn-primary"
                onClick={verifyOtp}
                disabled={loading}
              >
                Verify OTP
              </button>

              <div className="divider" />
              <button
                id="back-to-forgot-btn"
                className="back-link"
                onClick={() => setView('forgot')}
                disabled={loading}
              >
                ← Back
              </button>
            </>
          )}

          {/* ---------- VIEW: Dashboard ---------- */}
          {view === 'dashboard' && (
            <div className="dashboard-state">
              <header className="card-header">
                <div className="card-icon">🏠</div>
                <h1 className="card-title">Dashboard</h1>
                <p className="card-subtitle">
                  Logged in as <strong>{loginEmail || forgotEmail || 'user@example.com'}</strong>
                </p>
              </header>

              <div className="dashboard-actions">
                <button
                  id="logout-btn"
                  className="btn-secondary"
                  onClick={handleLogout}
                >
                  Log Out
                </button>
              </div>
            </div>
          )}

        </div>

        <footer className="footer">
          Secure Account Recovery • {new Date().getFullYear()}
        </footer>
      </main>
    </>
  );
}

export default App;
