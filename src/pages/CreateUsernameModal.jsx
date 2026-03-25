import React, { useState, useEffect, useRef } from "react";
import API from "../services/alnsApi";
import "../assets/css/CreateUsernameModal.css";
import PaymentDetailsModal from "./PaymentDetailsModal";
import { useLocation, useNavigate } from "react-router-dom";
// import { type } from "os";


// ─── Status Indicator ────────────────────────────────────────────────────────
function StatusIndicator({ checking, available, error }) {
    if (checking) return (
        <div className="cum-status checking">
            <svg className="spinning" width="15" height="15" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 12a9 9 0 11-6.219-8.56" />
            </svg>
            Checking availability…
        </div>
    );

    if (available === true) return (
        <div className="cum-status available">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            Great! This username is available
        </div>
    );

    if (available === false) return (
        <div className="cum-status taken">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M15 9l-6 6M9 9l6 6" />
            </svg>
            Username already taken — try one below
        </div>
    );

    if (error) return (
        <div className="cum-status api-error">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
            </svg>
            {error}
        </div>
    );

    return null;
}

// ─── Main Component ──────────────────────────────────────────────────────────
const CreateUsernameModal = ({ applicationId }) => {
    const [username, setUsername] = useState("");
    const [checking, setChecking] = useState(false);
    const [available, setAvailable] = useState(null);
    const [error, setError] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [processingPayment, setProcessing] = useState(false);
    const [showSuccessBanner, setShowSuccessBanner] = useState(false);

    // ── Payment modal state ────────────────────────────────────────────────
    // paymentData holds whatever the backend returns:
    // { amount, breakdown: [{label, value}], gras_url }
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentData, setPaymentData] = useState(null);
    const location = useLocation();
    const isRecordedPattadar = location.pathname === "/alns-recorded-pattadar";
    const navigate = useNavigate();

    const inputRef = useRef(null);

    // ── Auto-focus on mount ────────────────────────────────────────────────
    useEffect(() => {
        const t = setTimeout(() => inputRef.current?.focus(), 250);
        return () => clearTimeout(t);
    }, []);

    // ── Show success banner for 5s when applicationId is set ──────────────
    useEffect(() => {
        if (applicationId) {
            setShowSuccessBanner(true);
            const t = setTimeout(() => setShowSuccessBanner(false), 5000);
            return () => clearTimeout(t);
        }
    }, [applicationId]);

    // ── Input handler — lowercase, no spaces, alphanumeric + underscore ────
    const handleChange = (e) => {
        const value = e.target.value
            .toLowerCase()
            .replace(/\s/g, "")
            .replace(/[^a-z0-9_]/g, "");
        setUsername(value);
        setAvailable(null);
        setError("");
        setSuggestions([]);
    };

    // ── Debounced auto-check (fires 500ms after typing stops) ─────────────
    useEffect(() => {
        if (username.length < 4) return;
        const timer = setTimeout(checkUsername, 500);
        return () => clearTimeout(timer);
    }, [username]);

    // ── API check ─────────────────────────────────────────────────────────
    const checkUsername = async () => {
        if (!username || username.length < 4) return;
        setChecking(true);
        setError("");
        try {
            const res = await API.post("/users/check-username", { username });
            if (res.data.available) {
                setAvailable(true);
                setSuggestions([]);
            } else {
                setAvailable(false);
                setSuggestions(generateSuggestions(username));
            }
        } catch {
            setError("Could not check username. Please try again.");
        } finally {
            setChecking(false);
        }
    };

    // ── Generate 3 unique suggestions ─────────────────────────────────────
    const generateSuggestions = (base) =>
        Array.from({ length: 3 }, () => `${base}${Math.floor(Math.random() * 900 + 100)}`);

    // ── Pick a suggestion ──────────────────────────────────────────────────
    const pickSuggestion = (s) => {
        setUsername(s);
        setAvailable(null);
        setSuggestions([]);
        inputRef.current?.focus();
    };

    // ── Step 1: Save username → fetch payment order → open PaymentDetailsModal
    // ── NO Razorpay — we use e-GRAS (Assam Govt Gateway) ─────────────────
    // ── Step 1: Save username → fetch payment order → open PaymentDetailsModal
    //bkp
    // const proceedToPayment = async () => {
    //     if (!available || processingPayment) return;

    //     // ✅ If recorded pattadar — just create user, no payment
    //     if (isRecordedPattadar) {
    //         handleCreateUser();
    //         return;
    //     }

    //     setShowPaymentModal(true);
    // };


    const proceedToPayment = async () => {
        if (!available || processingPayment) return;

        await handleCreateUser();

        if (!isRecordedPattadar) {
            setShowPaymentModal(true);
        }
    };

    // 🆕 Create user for recorded pattadar
    // const handleCreateUser = async () => {
    //     setProcessing(true);
    //     try {
    //         const res = await API.post("/users/user-create", {
    //             username: username,
    //             application_id: applicationId,
    //             user_type: "RP",
    //         });

    //         console.log("User created:", res.data);
    //         // return;
    //         // show success or redirect
    //         navigate("/alns/payment-success/recorded-pattadar", {
    //             state: { applicationId: applicationId, type: "recorded-pattadar" }
    //         });
    //         setShowSuccessBanner(true);
    //     } catch (err) {
    //         setError(err.response?.data?.message || "Failed to create user.");
    //     } finally {
    //         setProcessing(false);
    //     }
    // };




    const handleCreateUser = async () => {
        setProcessing(true);
        try {
            const res = await API.post("/users/user-create", {
                username: username,
                application_id: applicationId,
                user_type: isRecordedPattadar ? "RP" : "IP",
            });

            

            if (isRecordedPattadar) {
                navigate("/alns/recorded-pattadar-success", {
                    state: { applicationId: applicationId, type: "recorded-pattadar" }
                });
            } else {
                // navigate("/alns/payment-success/interested-party", {
                //     state: { applicationId: applicationId, type: "interested-party" }
                // });
                setProcessing(true);
                setError("");

                try {

                    const res = await API.post("/alns-payment/create-payment-order", {
                        application_no: applicationId,
                        type:0,
                    });
                     
                        
                    setPaymentData(res.data.data.transaction_ref);
                    // setPaymentData(res.data);
                    setShowPaymentModal(true);

                } catch (err) {
                    setError(
                        err?.response?.data?.message ||
                        "Could not initiate payment. Please try again."
                    );
                } finally {
                    setProcessing(false);
                }
            }

            setShowSuccessBanner(true);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to create user.");
        } finally {
            setProcessing(false);
        }
    };

    // Input class based on state
    const inputClass = [
        "cum-input",
        available === true ? "is-available" : "",
        available === false ? "is-taken" : "",
    ].filter(Boolean).join(" ");

    const canProceed = available === true && !processingPayment;

    return (
        <>
            <div className="cum-overlay">
                <div className="cum-box">

                    {/* ── Header ────────────────────────────────────────────────── */}
                    <div className="cum-header">
                        <div className="cum-header-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                                stroke="rgba(255,255,255,0.92)" strokeWidth="2.2">
                                <circle cx="12" cy="8" r="4" />
                                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                            </svg>
                        </div>
                        <h2 className="cum-title">Create Your Login Details</h2>
                        <p className="cum-subtitle">Choose a username to access your ALNS account</p>
                    </div>

                    {/* ── Body ──────────────────────────────────────────────────── */}
                    <div className="cum-body">

                        {/* Success banner */}
                        {showSuccessBanner && (
                            <div className="cum-success-banner">
                                <div className="cum-success-icon">
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2.5">
                                        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                                        <polyline points="22 4 12 14.01 9 11.01" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="cum-success-title">Application Submitted Successfully!</div>

                                    <div className="cum-success-sub">
                                        {isRecordedPattadar ?
                                            "Your Recorded Pattadar party form has been saved to the database."
                                            : "Your interested party form has been saved to the database."}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Username field */}
                        <div className="cum-field-group">
                            <label className="cum-label" htmlFor="cum-username">
                                Username
                            </label>

                            <div className="cum-input-wrap">
                                <span className="cum-input-prefix">@</span>

                                <input
                                    id="cum-username"
                                    ref={inputRef}
                                    type="text"
                                    className={inputClass}
                                    placeholder="your_username"
                                    value={username}
                                    onChange={handleChange}
                                    maxLength={30}
                                    autoComplete="off"
                                    autoCorrect="off"
                                    autoCapitalize="off"
                                    spellCheck={false}
                                />

                                <span className="cum-input-icon">
                                    {checking ? (
                                        <svg className="spinning" width="16" height="16" viewBox="0 0 24 24"
                                            fill="none" stroke="#9ca3af" strokeWidth="2.5">
                                            <path d="M21 12a9 9 0 11-6.219-8.56" />
                                        </svg>
                                    ) : available === true ? (
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                            stroke="#16a34a" strokeWidth="2.5">
                                            <path d="M20 6L9 17l-5-5" />
                                        </svg>
                                    ) : available === false ? (
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                            stroke="#dc2626" strokeWidth="2.5">
                                            <path d="M18 6L6 18M6 6l12 12" />
                                        </svg>
                                    ) : null}
                                </span>
                            </div>

                            {/* Input rules */}
                            <div className="cum-rules">
                                <span className="cum-rule">
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                        stroke="#9ca3af" strokeWidth="2.5">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 8v4M12 16h.01" />
                                    </svg>
                                    Min 4 characters
                                </span>
                                <span className="cum-rule">
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                        stroke="#9ca3af" strokeWidth="2.5">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 8v4M12 16h.01" />
                                    </svg>
                                    a–z, 0–9, underscore only
                                </span>
                            </div>

                            <StatusIndicator checking={checking} available={available} error={error} />

                            {/* Suggestions */}
                            {available === false && suggestions.length > 0 && (
                                <div className="cum-suggestions">
                                    <div className="cum-suggestions-label">
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="2.5">
                                            <circle cx="12" cy="12" r="10" />
                                            <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
                                            <path d="M12 17h.01" />
                                        </svg>
                                        Available alternatives
                                    </div>
                                    <div className="cum-suggest-pills">
                                        {suggestions.map((s, i) => (
                                            <button
                                                key={i}
                                                className="cum-suggest-btn"
                                                onClick={() => pickSuggestion(s)}
                                            >
                                                @{s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="cum-divider" />

                        {/* Note box */}
                        <div className="cum-note-box">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                                stroke="#2d5a42" strokeWidth="2.2">
                                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92" />
                            </svg>
                            <p className="cum-note-text">
                                A <strong>temporary password</strong> will be sent to your registered
                                mobile number. Please remember your username for future logins.
                            </p>
                        </div>

                        {/* CTA */}
                        <button
                            className="cum-pay-btn"
                            disabled={!canProceed}
                            onClick={proceedToPayment}
                        >
                            {processingPayment ? (
                                <>
                                    <span className="btn-spinner" />
                                    Please wait…
                                </>
                            ) : canProceed ? (
                                <>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2.5">
                                        {isRecordedPattadar ? (
                                            // 🆕 User icon for RP
                                            <><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></>
                                        ) : (
                                            // Payment icon for IP
                                            <><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></>
                                        )}
                                    </svg>
                                    {/* 🆕 Different label based on type */}
                                    {isRecordedPattadar ? "Submit & Create Account" : "Proceed to Payment"}
                                </>
                            ) : (
                                <>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2.5">
                                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                        <path d="M7 11V7a5 5 0 0110 0v4" />
                                    </svg>
                                    {username.length < 4
                                        ? "Enter at least 4 characters"
                                        : checking
                                            ? "Checking username…"
                                            : "Choose an available username"}
                                </>
                            )}
                        </button>

                    </div>
                </div>
            </div>

            {/* ── PaymentDetailsModal mounts on top when ready ─────────────── */}
            {showPaymentModal && (
                <PaymentDetailsModal
                    applicationId={applicationId}
                    paymentData={paymentData}
                    username={username}
                    onClose={() => setShowPaymentModal(false)}
                />
            )}
        </>
    );
};

export default CreateUsernameModal;