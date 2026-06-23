// import { useState, useEffect } from 'react';
// import './styles.css';

// // ============================================
// // CONFIGURATION — Replace these with your actual n8n webhook URLs
// // ============================================
// const FORGOT_PASSWORD_WEBHOOK = 'http://localhost:5678/webhook/forgot-password';
// const VERIFY_RESET_WEBHOOK = 'http://localhost:5678/webhook/verify-reset';

// /**
//  * App Component
//  * 
//  * Single-page flow supporting:
//  *   1. "login"      → Login form (Email & Password) - DEFAULT START PAGE
//  *   2. "forgot"     → Email input + "Send Authentication Mail" button
//  *   3. "emailSent"  → Confirmation that the email was sent
//  *   4. "verifying"  → Auto-triggered when ?verified=true is detected in the URL
//  *   5. "resetDone"  → Temporary password has been sent
//  */
// function App() {
//   // --- State ---
//   const [view, setView] = useState('login');        // Start with the 'login' view
//   const [loginEmail, setLoginEmail] = useState(''); // Email for login
//   const [loginPassword, setLoginPassword] = useState(''); // Password for login
//   const [forgotEmail, setForgotEmail] = useState(''); // Email for forgot password flow
//   const [loading, setLoading] = useState(false);    // Loading state for buttons
//   const [error, setError] = useState('');           // Error messages
//   const [success, setSuccess] = useState('');       // Success messages

//   // ============================================
//   // STEP 2 — Check URL for verification params on mount
//   // If the URL contains ?email=...&verified=true,
//   // auto-trigger the password reset webhook.
//   // ============================================
//   useEffect(() => {
//     const params = new URLSearchParams(window.location.search);
//     const verifiedParam = params.get('verified');
//     const emailParam = params.get('email');

//     if (verifiedParam === 'true' && emailParam) {
//       // Show verifying UI while the request is in-flight
//       setView('verifying');
//       handleVerifyReset(emailParam);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // ============================================
//   // LOGIN FLOW (Mock Implementation)
//   // ============================================
//   function handleLoginSubmit(e) {
//     e.preventDefault();
//     setError('');
//     setSuccess('');

//     if (!loginEmail || !loginPassword) {
//       setError('Please fill in all fields.');
//       return;
//     }

//     setLoading(true);

//     // Simulate API request to log in
//     setTimeout(() => {
//       setLoading(false);
//       setSuccess('Logged in successfully! (Simulated)');
//     }, 1500);
//   }

//   // ============================================
//   // STEP 1 — Send the forgot password email
//   // POST { email } to the n8n forgot-password webhook
//   // ============================================
//   async function handleForgotPassword(e) {
//     e.preventDefault();
//     setError('');
//     setSuccess('');

//     // Basic email validation
//     if (!forgotEmail || !forgotEmail.includes('@')) {
//       setError('Please enter a valid email address.');
//       return;
//     }

//     setLoading(true);

//     try {
//       const response = await fetch(FORGOT_PASSWORD_WEBHOOK, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email: forgotEmail }),
//       });

//       if (!response.ok) {
//         throw new Error(`Server responded with status ${response.status}`);
//       }

//       // Success — move to the "email sent" view
//       setView('emailSent');
//     } catch (err) {
//       console.error('Forgot password error:', err);
//       setError('Something went wrong. Please try again later.');
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ============================================
//   // STEP 2 — Verify the reset & request temp password
//   // POST { email } to the n8n verify-reset webhook
//   // ============================================
//   async function handleVerifyReset(verifiedEmail) {
//     try {
//       const response = await fetch(VERIFY_RESET_WEBHOOK, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email: verifiedEmail }),
//       });

//       if (!response.ok) {
//         throw new Error(`Server responded with status ${response.status}`);
//       }

//       // Success — show the "reset done" view
//       setView('resetDone');

//       // Clean up the URL params so refreshing doesn't re-trigger
//       window.history.replaceState({}, document.title, '/');
//     } catch (err) {
//       console.error('Verify reset error:', err);
//       setError('Verification failed. Please try again or request a new link.');
//       setView('forgot');

//       // Clean up URL params on error too
//       window.history.replaceState({}, document.title, '/');
//     }
//   }

//   // ============================================
//   // Reset everything back to the initial login page
//   // ============================================
//   function handleBackToLogin() {
//     setView('login');
//     setForgotEmail('');
//     setError('');
//     setSuccess('');
//   }

//   // ============================================
//   // Switch to the Forgot Password Form view
//   // ============================================
//   function handleGoToForgot() {
//     setView('forgot');
//     setError('');
//     setSuccess('');
//   }

//   // ============================================
//   // RENDER — Choose which UI to display based on `view`
//   // ============================================
//   return (
//     <>
//       {/* Animated background orbs */}
//       <div className="background-effects">
//         <div className="orb orb-1" />
//         <div className="orb orb-2" />
//         <div className="orb orb-3" />
//       </div>

//       <main className="page-container">
//         <div className="card">

//           {/* ---------- VIEW: Login Page ---------- */}
//           {view === 'login' && (
//             <>
//               <header className="card-header">
//                 <div className="card-icon">👤</div>
//                 <h1 className="card-title">Welcome Back</h1>
//                 <p className="card-subtitle">
//                   Enter your credentials to access your account.
//                 </p>
//               </header>

//               {/* Success alert */}
//               {success && (
//                 <div className="alert alert-success" id="success-alert">
//                   <span className="alert-icon">✨</span>
//                   {success}
//                 </div>
//               )}

//               {/* Error alert */}
//               {error && (
//                 <div className="alert alert-error" id="error-alert">
//                   <span className="alert-icon">⚠️</span>
//                   {error}
//                 </div>
//               )}

//               <form onSubmit={handleLoginSubmit}>
//                 <div className="form-group">
//                   <label htmlFor="login-email" className="form-label">
//                     Email Address
//                   </label>
//                   <input
//                     id="login-email"
//                     className="form-input"
//                     type="email"
//                     placeholder="you@example.com"
//                     value={loginEmail}
//                     onChange={(e) => setLoginEmail(e.target.value)}
//                     disabled={loading}
//                     autoFocus
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label htmlFor="login-password" className="form-label">
//                     Password
//                   </label>
//                   <input
//                     id="login-password"
//                     className="form-input"
//                     type="password"
//                     placeholder="••••••••"
//                     value={loginPassword}
//                     onChange={(e) => setLoginPassword(e.target.value)}
//                     disabled={loading}
//                     required
//                   />
//                 </div>

//                 <div className="form-row">
//                   <label className="checkbox-container">
//                     <input type="checkbox" disabled={loading} />
//                     <span>Remember me</span>
//                   </label>
//                   <button
//                     type="button"
//                     className="forgot-link-btn"
//                     onClick={handleGoToForgot}
//                     disabled={loading}
//                   >
//                     Forgot Password?
//                   </button>
//                 </div>

//                 <button
//                   id="login-btn"
//                   className="btn-primary"
//                   type="submit"
//                   disabled={loading}
//                 >
//                   <span className="btn-content">
//                     {loading && <span className="spinner" />}
//                     {loading ? 'Logging in…' : 'Log In'}
//                   </span>
//                 </button>
//               </form>
//             </>
//           )}

//           {/* ---------- VIEW: Forgot Password Form ---------- */}
//           {view === 'forgot' && (
//             <>
//               <header className="card-header">
//                 <div className="card-icon">🔐</div>
//                 <h1 className="card-title">Forgot Password?</h1>
//                 <p className="card-subtitle">
//                   No worries! Enter your email and we'll send you
//                   an authentication link to reset your password.
//                 </p>
//               </header>

//               {/* Error alert */}
//               {error && (
//                 <div className="alert alert-error" id="error-alert">
//                   <span className="alert-icon">⚠️</span>
//                   {error}
//                 </div>
//               )}

//               <form onSubmit={handleForgotPassword}>
//                 <div className="form-group">
//                   <label htmlFor="forgot-email" className="form-label">
//                     Email Address
//                   </label>
//                   <input
//                     id="forgot-email"
//                     className="form-input"
//                     type="email"
//                     placeholder="you@example.com"
//                     value={forgotEmail}
//                     onChange={(e) => setForgotEmail(e.target.value)}
//                     disabled={loading}
//                     autoFocus
//                     required
//                   />
//                 </div>

//                 <button
//                   id="send-auth-btn"
//                   className="btn-primary"
//                   type="submit"
//                   disabled={loading}
//                 >
//                   <span className="btn-content">
//                     {loading && <span className="spinner" />}
//                     {loading ? 'Sending…' : 'Send Authentication Mail'}
//                   </span>
//                 </button>
//               </form>

//               <div className="divider" />
//               <button
//                 id="back-to-login-btn"
//                 className="back-link"
//                 onClick={handleBackToLogin}
//                 disabled={loading}
//               >
//                 ← Back to Login
//               </button>
//             </>
//           )}

//           {/* ---------- VIEW: Email Sent Confirmation ---------- */}
//           {view === 'emailSent' && (
//             <div className="success-state">
//               <div className="success-icon-wrapper">✉️</div>
//               <h2 className="success-title">Authentication mail sent successfully</h2>
//               <p className="success-message">
//                 Please check your email and click the authentication link.
//                 If you don't see it, check your spam folder.
//               </p>
//               <div className="divider" />
//               <button
//                 id="back-to-login-btn-2"
//                 className="back-link"
//                 onClick={handleBackToLogin}
//               >
//                 ← Back to Login
//               </button>
//             </div>
//           )}

//           {/* ---------- VIEW: Verifying (auto-triggered from URL) ---------- */}
//           {view === 'verifying' && (
//             <div className="verifying-state">
//               <div className="verifying-spinner" />
//               <p className="verifying-text">Verifying your identity…</p>
//             </div>
//           )}

//           {/* ---------- VIEW: Password Reset Complete ---------- */}
//           {view === 'resetDone' && (
//             <div className="success-state">
//               <div className="success-icon-wrapper">✅</div>
//               <h2 className="success-title">New temporary password sent to your email</h2>
//               <p className="success-message">
//                 Please check your inbox for your new temporary password.
//                 Use it to log in and change your password right away.
//               </p>
//               <div className="divider" />
//               <button
//                 id="back-to-login-btn-3"
//                 className="back-link"
//                 onClick={handleBackToLogin}
//               >
//                 ← Back to Login
//               </button>
//             </div>
//           )}

//         </div>

//         <footer className="footer">
//           Secure Account Recovery • {new Date().getFullYear()}
//         </footer>
//       </main>
//     </>
//   );
// }

// export default App;


import { useState, useEffect } from 'react';
import './styles.css';

// ============================================
// CONFIGURATION — Live n8n production webhook URLs integrated
// ============================================
const FORGOT_PASSWORD_WEBHOOK = 'http://localhost:5678/webhook/forgot-password';
const VERIFY_RESET_WEBHOOK = 'http://localhost:5678/webhook/verify-reset';

/**
 * App Component
 * * Single-page flow supporting:
 * 1. "login"       → Login form (Email & Password) - DEFAULT START PAGE
 * 2. "forgot"      → Email input + "Send Authentication Mail" button
 * 3. "emailSent"   → Confirmation that the email was sent
 * 4. "verifying"   → Auto-triggered when ?verified=true is detected in the URL
 * 5. "resetDone"   → Temporary password has been sent
 */
function App() {
    // --- State ---
    const [view, setView] = useState('login');        // Start with the 'login' view
    const [loginEmail, setLoginEmail] = useState(''); // Email for login
    const [loginPassword, setLoginPassword] = useState(''); // Password for login
    const [forgotEmail, setForgotEmail] = useState(''); // Email for forgot password flow
    const [loading, setLoading] = useState(false);    // Loading state for buttons
    const [error, setError] = useState('');           // Error messages
    const [success, setSuccess] = useState('');       // Success messages

    // ============================================
    // STEP 2 — Check URL for verification params on mount
    // If the URL contains ?email=...&verified=true,
    // auto-trigger the password reset webhook.
    // ============================================
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const verifiedParam = params.get('verified');
        const emailParam = params.get('email');

        if (verifiedParam === 'true' && emailParam) {
            // Show verifying UI while the request is in-flight
            setView('verifying');
            handleVerifyReset(emailParam);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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

        loading(true);

        // Simulate API request to log in
        setTimeout(() => {
            setLoading(false);
            setSuccess('Logged in successfully! (Simulated)');
        }, 1500);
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

            // Success — move to the "email sent" view
            setView('emailSent');
        } catch (err) {
            console.error('Forgot password error:', err);
            setError('Something went wrong. Please try again later.');
        } finally {
            setLoading(false);
        }
    }

    // ============================================
    // STEP 2 — Verify the reset & request temp password
    // POST { email } to the n8n verify-reset webhook
    // ============================================
    async function handleVerifyReset(verifiedEmail) {
        try {
            const response = await fetch(VERIFY_RESET_WEBHOOK, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: verifiedEmail }),
            });

            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }

            // Success — show the "reset done" view
            setView('resetDone');

            // Clean up the URL params so refreshing doesn't re-trigger
            window.history.replaceState({}, document.title, '/');
        } catch (err) {
            console.error('Verify reset error:', err);
            setError('Verification failed. Please try again or request a new link.');
            setView('forgot');

            // Clean up URL params on error too
            window.history.replaceState({}, document.title, '/');
        }
    }

    // ============================================
    // Reset everything back to the initial login page
    // ============================================
    function handleBackToLogin() {
        setView('login');
        setForgotEmail('');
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
                                    an authentication link to reset your password.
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
                                        {loading ? 'Sending…' : 'Send Authentication Mail'}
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

                    {/* ---------- VIEW: Email Sent Confirmation ---------- */}
                    {view === 'emailSent' && (
                        <div className="success-state">
                            <div className="success-icon-wrapper">✉️</div>
                            <h2 className="success-title">Authentication mail sent successfully</h2>
                            <p className="success-message">
                                Please check your email and click the authentication link.
                                If you don't see it, check your spam folder.
                            </p>
                            <div className="divider" />
                            <button
                                id="back-to-login-btn-2"
                                className="back-link"
                                onClick={handleBackToLogin}
                            >
                                ← Back to Login
                            </button>
                        </div>
                    )}

                    {/* ---------- VIEW: Verifying (auto-triggered from URL) ---------- */}
                    {view === 'verifying' && (
                        <div className="verifying-state">
                            <div className="verifying-spinner" />
                            <p className="verifying-text">Verifying your identity…</p>
                        </div>
                    )}

                    {/* ---------- VIEW: Password Reset Complete ---------- */}
                    {view === 'resetDone' && (
                        <div className="success-state">
                            <div className="success-icon-wrapper">✅</div>
                            <h2 className="success-title">New temporary password sent to your email</h2>
                            <p className="success-message">
                                Please check your inbox for your new temporary password.
                                Use it to log in and change your password right away.
                            </p>
                            <div className="divider" />
                            <button
                                id="back-to-login-btn-3"
                                className="back-link"
                                onClick={handleBackToLogin}
                            >
                                ← Back to Login
                            </button>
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