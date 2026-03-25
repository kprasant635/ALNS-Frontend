import { useState } from "react";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@300;400;500;600&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #f0eeea;
    font-family: 'Inter', sans-serif;
    color: #1a2e1a;
    min-height: 100vh;
  }

  .page {
    min-height: 100vh;
    background: #f0eeea;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 16px;
  }

  .card {
    width: 100%;
    max-width: 860px;
    background: #fff;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 4px 40px rgba(0,0,0,0.08);
  }

  /* ── Header ── */
  .header {
    background: linear-gradient(135deg, #1e4d2b 0%, #2d6a3f 60%, #3a7a4e 100%);
    padding: 36px 44px 40px;
    position: relative;
    overflow: hidden;
  }
  .header::after {
    content: '';
    position: absolute;
    right: -40px; top: -40px;
    width: 220px; height: 220px;
    border-radius: 50%;
    background: rgba(255,255,255,0.06);
  }
  .header::before {
    content: '';
    position: absolute;
    right: 60px; top: 30px;
    width: 120px; height: 120px;
    border-radius: 50%;
    background: rgba(255,255,255,0.04);
  }
  .header-title {
    font-family: 'Playfair Display', serif;
    font-size: 32px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 6px;
    position: relative;
  }
  .header-sub {
    font-size: 14px;
    color: rgba(255,255,255,0.55);
    font-weight: 400;
    position: relative;
  }

  /* ── Body ── */
  .body { padding: 36px 44px 44px; }

  /* ── Abort Banner ── */
  .abort-banner {
    background: #faf5ff;
    border: 1.5px solid #a855f7;
    border-radius: 12px;
    padding: 20px 24px;
    display: flex;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 28px;
    flex-wrap: wrap;
  }
  .abort-icon-wrap {
    width: 48px; height: 48px;
    border-radius: 50%;
    background: #f3e8ff;
    border: 2px solid #a855f7;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 22px;
  }
  .abort-text { flex: 1; min-width: 200px; }
  .abort-text h2 {
    font-size: 15px;
    font-weight: 600;
    color: #6b21a8;
    margin-bottom: 5px;
  }
  .abort-text p {
    font-size: 13px;
    color: #7e22ce;
    line-height: 1.65;
    opacity: 0.85;
  }
  .abort-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #f3e8ff;
    border: 1px solid #a855f7;
    border-radius: 20px;
    padding: 5px 14px;
    font-size: 11px;
    font-weight: 600;
    color: #6b21a8;
    text-transform: uppercase;
    letter-spacing: 0.09em;
    flex-shrink: 0;
    align-self: flex-start;
  }
  .abort-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: #a855f7;
  }

  /* ── Info notice ── */
  .info-notice {
    background: #fffbeb;
    border: 1px solid #fcd34d;
    border-radius: 8px;
    padding: 13px 18px;
    margin-bottom: 28px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    color: #92600a;
    line-height: 1.5;
  }

  /* ── Section heading ── */
  .section-head {
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    color: #1e4d2b;
    margin-bottom: 14px;
  }
  .section-head::after {
    content: '';
    flex: 1;
    height: 1px;
    background: #e4e4dc;
  }

  /* ── Applicant card ── */
  .info-card {
    background: #f4faf5;
    border: 1px solid #d4ecd8;
    border-radius: 10px;
    padding: 20px 24px;
    display: flex;
    gap: 40px;
    margin-bottom: 28px;
    flex-wrap: wrap;
  }
  .info-field label {
    display: block;
    font-size: 11.5px;
    color: #6b8f6b;
    margin-bottom: 4px;
  }
  .info-field span {
    font-size: 15px;
    font-weight: 600;
    color: #1a2e1a;
  }

  /* ── Detail grid ── */
  .detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 28px;
  }
  .detail-box {
    background: #fafaf8;
    border: 1px solid #eaeae2;
    border-radius: 10px;
    padding: 16px 20px;
  }
  .detail-box label {
    display: block;
    font-size: 10.5px;
    color: #999;
    text-transform: uppercase;
    letter-spacing: 0.09em;
    margin-bottom: 5px;
  }
  .detail-box span {
    font-size: 14.5px;
    font-weight: 600;
    color: #1a2e1a;
  }
  .detail-box .amount {
    font-size: 20px;
    color: #6b21a8;
  }
  .detail-box .txn {
    font-family: monospace;
    font-size: 13px;
    color: #555;
    word-break: break-all;
  }
  .detail-box .aborted-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: #f3e8ff;
    color: #6b21a8;
    font-size: 11.5px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 20px;
    border: 1px solid #d8b4fe;
  }

  /* ── Timeline ── */
  .steps-wrap { margin-bottom: 28px; }
  .steps {
    display: flex;
    align-items: flex-start;
    padding: 4px 8px 0;
    position: relative;
  }
  .step-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
  }
  .step-item:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 18px;
    left: calc(50% + 18px);
    right: calc(-50% + 18px);
    height: 2px;
    background: #e4e4dc;
    z-index: 0;
  }
  .step-item.done:not(:last-child)::after   { background: #2d6a3f; }
  .step-item.aborted:not(:last-child)::after { background: #e9d5ff; }

  .step-circle {
    width: 36px; height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    position: relative;
    z-index: 1;
    margin-bottom: 9px;
  }
  .step-circle.done    { background: #2d6a3f; color: #fff; font-size: 17px; }
  .step-circle.aborted { background: #f3e8ff; border: 2px solid #a855f7; color: #a855f7; font-size: 16px; }
  .step-circle.pending { background: #f5f5f3; border: 2px solid #d8d8d0; color: #bbb; font-size: 12px; font-weight: 600; }

  .step-label {
    font-size: 11px;
    font-weight: 500;
    color: #888;
    text-align: center;
    line-height: 1.4;
  }
  .step-label.done    { color: #1e4d2b; font-weight: 600; }
  .step-label.aborted { color: #6b21a8; font-weight: 600; }

  /* ── Next steps ── */
  .next-steps {
    background: #f8faf8;
    border: 1px solid #d4ecd8;
    border-radius: 10px;
    padding: 20px 24px;
    margin-bottom: 28px;
  }
  .next-steps h3 {
    font-size: 12px;
    font-weight: 600;
    color: #1e4d2b;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 14px;
  }
  .next-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 10px;
    font-size: 13px;
    color: #444;
    line-height: 1.5;
  }
  .next-item:last-child { margin-bottom: 0; }
  .next-num {
    width: 22px; height: 22px;
    border-radius: 50%;
    background: #1e4d2b;
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }

  /* ── Actions ── */
  .actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
  .btn-primary {
    flex: 1;
    min-width: 160px;
    padding: 13px 20px;
    background: #1e4d2b;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-family: 'Inter', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, transform 0.15s;
  }
  .btn-primary:hover { background: #2d6a3f; transform: translateY(-1px); }

  .btn-purple {
    flex: 1;
    min-width: 140px;
    padding: 13px 20px;
    background: #7c3aed;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-family: 'Inter', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, transform 0.15s;
  }
  .btn-purple:hover { background: #6d28d9; transform: translateY(-1px); }

  .btn-ghost {
    padding: 13px 20px;
    background: transparent;
    border: 1.5px solid #d8d8d0;
    border-radius: 8px;
    font-family: 'Inter', sans-serif;
    font-size: 13px;
    font-weight: 500;
    color: #666;
    cursor: pointer;
    transition: all 0.2s;
    white-space: nowrap;
  }
  .btn-ghost:hover { border-color: #1e4d2b; color: #1e4d2b; }

  .footer-note {
    margin-top: 20px;
    font-size: 11.5px;
    color: #aaa;
    line-height: 1.6;
    text-align: center;
    padding: 0 12px;
  }

  /* ── Toast ── */
  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    background: #1e4d2b;
    color: #fff;
    padding: 10px 20px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    animation: fadeup 2s ease forwards;
    pointer-events: none;
    z-index: 999;
  }
  @keyframes fadeup {
    0%   { opacity: 0; transform: translateX(-50%) translateY(8px); }
    15%, 80% { opacity: 1; transform: translateX(-50%) translateY(0); }
    100% { opacity: 0; transform: translateX(-50%) translateY(-4px); }
  }

  @media (max-width: 600px) {
    .header { padding: 26px 22px 30px; }
    .header-title { font-size: 24px; }
    .body { padding: 24px 20px 32px; }
    .detail-grid { grid-template-columns: 1fr; }
    .info-card { gap: 18px; }
  }
`;

const STEPS = [
    { key: "a", label: "Payment\nInitiated", status: "done", icon: "✓" },
    { key: "b", label: "User\nAborted", status: "aborted", icon: "⊘" },
    { key: "c", label: "Verification", status: "pending", icon: "3" },
    { key: "d", label: "Confirmed", status: "pending", icon: "4" },
];

export default function PaymentAborted() {
    const [toast, setToast] = useState(false);

    // Replace with real data from Laravel redirect / query params
    const p = {
        name: "Utpal Adhikary",
        phone: "–",
        address: "Vill – abcd xzy, Dist – Goalpara, Assam",
        appNo: "APP-2026-GLP-00421",
        amount: "₹ 4,500.00",
        txnId: "PGW-2026-00847F3C",
        service: "Land Registration Fee",
        date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        bank: "State Bank of India",
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    };

    const copyTxn = () => {
        navigator.clipboard.writeText(p.txnId).catch(() => { });
        setToast(true);
        setTimeout(() => setToast(false), 2000);
    };

    return (
        <>
            <style>{style}</style>
            <div className="page">
                <div className="card">

                    {/* ── Header ── */}
                    <div className="header">
                        <div className="header-title">Recorded Pattadar</div>
                        <div className="header-sub">Land registration form — Assam Revenue Dept.</div>
                    </div>

                    {/* ── Body ── */}
                    <div className="body">

                        {/* Abort Banner */}
                        <div className="abort-banner">
                            <div className="abort-icon-wrap">⊘</div>
                            <div className="abort-text">
                                <h2>Payment Aborted — Transaction Cancelled by User</h2>
                                <p>
                                    You cancelled the payment before it was completed. No amount has been charged
                                    to your account. Your application details are saved — you can retry anytime.
                                </p>
                            </div>
                            <div className="abort-badge">
                                <span className="abort-dot" /> Aborted
                            </div>
                        </div>

                        {/* Info notice */}
                        <div className="info-notice">
                            ℹ️ &nbsp;No money has been deducted from your account. Your application
                            &nbsp;<strong>{p.appNo}</strong>&nbsp; is still active and saved.
                        </div>

                        {/* Applicant Details */}
                        <div className="section-head">👤 Applicant Details</div>
                        <div className="info-card">
                            <div className="info-field">
                                <label>Name in Aadhaar</label>
                                <span>{p.name}</span>
                            </div>
                            <div className="info-field">
                                <label>Phone No.</label>
                                <span>{p.phone}</span>
                            </div>
                            <div className="info-field">
                                <label>Address</label>
                                <span>{p.address}</span>
                            </div>
                        </div>

                        {/* Payment Details */}
                        <div className="section-head">💳 Payment Details</div>
                        <div className="detail-grid">
                            <div className="detail-box">
                                <label>Application No.</label>
                                <span className="txn">{p.appNo}</span>
                            </div>
                            <div className="detail-box">
                                <label>Amount</label>
                                <span className="amount">{p.amount}</span>
                            </div>
                            <div className="detail-box">
                                <label>Transaction ID</label>
                                <span
                                    className="txn"
                                    style={{ cursor: "pointer" }}
                                    onClick={copyTxn}
                                    title="Click to copy"
                                >
                                    {p.txnId} ⎘
                                </span>
                            </div>
                            <div className="detail-box">
                                <label>Service</label>
                                <span>{p.service}</span>
                            </div>
                            <div className="detail-box">
                                <label>Date & Time</label>
                                <span>{p.date}, {p.time}</span>
                            </div>
                            <div className="detail-box">
                                <label>Status</label>
                                <span className="aborted-tag">⊘ Aborted</span>
                            </div>
                        </div>

                        {/* Steps */}
                        <div className="steps-wrap">
                            <div className="section-head">📋 Transaction Timeline</div>
                            <div className="steps">
                                {STEPS.map(s => (
                                    <div className={`step-item ${s.status}`} key={s.key}>
                                        <div className={`step-circle ${s.status}`}>{s.icon}</div>
                                        <div className={`step-label ${s.status}`}>
                                            {s.label.split("\n").map((l, i) => <div key={i}>{l}</div>)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* What to do next */}
                        <div className="next-steps">
                            <h3>What to do next</h3>
                            <div className="next-item">
                                <span className="next-num">1</span>
                                <span>Your application is saved. Click <strong>Retry Payment</strong> to complete the registration without re-filling the form.</span>
                            </div>
                            <div className="next-item">
                                <span className="next-num">2</span>
                                <span>Ensure your bank account has sufficient balance and your internet connection is stable before retrying.</span>
                            </div>
                            <div className="next-item">
                                <span className="next-num">3</span>
                                <span>If you need help, contact support with Application No. <strong>{p.appNo}</strong>.</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="actions">
                            <button className="btn-purple" onClick={() => alert("Redirecting to payment gateway...")}>
                                🔄 Retry Payment
                            </button>
                            <button className="btn-primary" onClick={() => alert("Redirecting to application...")}>
                                ← Back to Application
                            </button>
                            <button className="btn-ghost" onClick={() => alert("Support: 1800-XXX-XXXX")}>
                                Contact Support
                            </button>
                        </div>

                        <p className="footer-note">
                            Payment was cancelled before processing. No charge has been applied.
                            Your application data is preserved and ready for retry.
                        </p>

                    </div>
                </div>
            </div>

            {toast && <div className="toast">Transaction ID copied!</div>}
        </>
    );
}