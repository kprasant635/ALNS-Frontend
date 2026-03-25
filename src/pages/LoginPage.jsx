// LoginPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../assets/css/LoginPage.css";

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async () => {
        if (!username || !password) {
            setError("Please enter both username and password.");
            return;
        }
        setError("");
        setLoading(true);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Login failed");

            // Store token & redirect
            localStorage.setItem("kycToken", data.kycToken);
            navigate("/application/existing?kycToken=" + data.kycToken);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Add these icon components at the top of LoginPage.jsx (or in a separate Icons.jsx)

    function UserIcon() {
        return (
            <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
                    stroke="#e8ede8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="7" r="4"
                    stroke="#e8ede8" strokeWidth="1.5" />
            </svg>
        );
    }

    function LockIcon() {
        return (
            <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="11" width="18" height="11" rx="2"
                    stroke="#e8ede8" strokeWidth="1.5" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4"
                    stroke="#e8ede8" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        );
    }

    function EyeIcon() {
        return (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                    stroke="currentColor" strokeWidth="1.5" />
                <circle cx="12" cy="12" r="3"
                    stroke="currentColor" strokeWidth="1.5" />
            </svg>
        );
    }

    function EyeOffIcon() {
        return (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
                    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"
                    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"
                    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="3" y1="3" x2="21" y2="21"
                    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        );
    }

    function BrandIcon() {
        return (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L3 7v10l9 5 9-5V7L12 2z"
                    stroke="#a8e6a8" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M12 22V12M3 7l9 5 9-5"
                    stroke="#a8e6a8" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        );
    }

    function PhoneIcon() {
        return (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.61 19a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 3.09 4.18 2 2 0 0 1 5.06 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L9.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 23 16.92z"
                    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        );
    }

    function ArrowIcon() {
        return (
            <svg className="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path d="M5 12h14M13 6l6 6-6 6"
                    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }

    return (
        <div className="login-root">
            <div className="bg-pattern" />
            <div className="grid-lines" />

            {/* Left Panel */}
            <div className="left-panel">
                <div className="brand">
                    <div className="brand-mark">
                        <BrandIcon />
                    </div>
                    <span className="brand-name">Assam Registry</span>
                </div>
                <div className="left-content">
                    <div className="left-tag">Secure Portal</div>
                    <h1 className="left-heading">
                        Your trusted<br /><em>digital identity</em><br />gateway.
                    </h1>
                    <p className="left-sub">
                        Access your eKYC verified profile, manage applications,
                        and track your status — all in one place.
                    </p>
                </div>
                <div className="stats-row">
                    <div className="stat"><div className="stat-num">2.4M+</div><div className="stat-lbl">Verified users</div></div>
                    <div className="divider-v" />
                    <div className="stat"><div className="stat-num">99.8%</div><div className="stat-lbl">Uptime</div></div>
                    <div className="divider-v" />
                    <div className="stat"><div className="stat-num">ISO 27001</div><div className="stat-lbl">Certified</div></div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="right-panel">
                <div className="form-wrap">
                    <div className="form-eyebrow">Welcome back</div>
                    <div className="form-title">Sign in to continue</div>

                    {error && <div className="error-msg">{error}</div>}

                    <div className="field">
                        <label>Username</label>
                        <div className="input-wrap">
                            <UserIcon />
                            <input
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                            />
                        </div>
                    </div>

                    <div className="field">
                        <div className="field-row">
                            <label>Password</label>
                            <a href="/forgot-password" className="forgot">Forgot password?</a>
                        </div>
                        <div className="input-wrap">
                            <LockIcon />
                            <input
                                type={showPw ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                            />
                            <button className="toggle-pw" onClick={() => setShowPw(!showPw)}>
                                {showPw ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                        </div>
                    </div>

                    <button className="btn-login" onClick={handleLogin} disabled={loading}>
                        {loading ? "Signing in..." : "Sign in →"}
                    </button>

                    {/* <div className="divider-h"><span>or</span></div>

                    <button className="btn-otp" onClick={() => navigate("/login/otp")}>
                        Login with OTP
                    </button> */}

                    {/* <div className="signup-row">
                        Don't have an account? <a href="/register">Register here</a>
                    </div> */}
                </div>
            </div>
        </div>
    );
}