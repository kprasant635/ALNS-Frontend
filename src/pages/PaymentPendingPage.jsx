import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import API, { PAYMENT_VERIFY_URL } from "../services/alnsApi";
import "../assets/css/PaymentPending.css";

const STEPS = [
    { key: "a", label: "Payment\nInitiated", status: "done", icon: "✓" },
    { key: "b", label: "Bank\nProcessing", status: "active", icon: "⟳" },
    { key: "c", label: "Verification", status: "pending", icon: "3" },
    { key: "d", label: "Confirmed", status: "pending", icon: "4" },
];

export default function PaymentPendingPage() {

    const location = useLocation();

    const [elapsed, setElapsed] = useState(0);
    const [loading, setLoading] = useState(true);

    const [payment, setPayment] = useState({
        name: "",
        phone: "",
        address: "",
        amount: "",
        txnId: "",
        service: "",
        date: "",
        bank: "",
        status: "pending",
        'application_no': "",
    });

    // timer
    useEffect(() => {
        const id = setInterval(() => setElapsed(e => e + 1), 1000);
        return () => clearInterval(id);
    }, []);

    // fetch payment details
    useEffect(() => {

        const params = new URLSearchParams(location.search);
        const appNo = params.get("application_no");

        if (!appNo) {
            setLoading(false);
            return;
        }

        fetchPaymentDetails(appNo);

        // auto refresh every 5 sec
        const interval = setInterval(() => {
            fetchPaymentDetails(appNo);
        }, 5000);

        return () => clearInterval(interval);

    }, [location]);



    const fetchPaymentDetails = async (appNo) => {

        try {

            const res = await API.get("/alns-payment/payment/details", {
                params: { application_id: appNo },
            });

            const data = res.data.data;
            console.log(data);

            setPayment({
                name: data.name || "NA",
                phone: data.mobile_no || "NA",
                address: data.address || "NA",
                amount: `₹ ${Number(data.amount).toLocaleString("en-IN")}`,
                txnId: data.transaction_no || "Generating...",
                service: data.service_name || "ALNS Service",
                date: data.date || "NA",
                bank: data.bank_name || "Bank",
                status: data.status,
                application_no: data.application_no || "NA",
            });

        } catch (error) {

            console.log("payment fetch error", error);

        } finally {

            setLoading(false);

        }

    };


    const fmt = s =>
        `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60)
            .toString()
            .padStart(2, "0")}`;



    const verifyPayment = async () => {
        try {
            const params = new URLSearchParams(location.search);
            const appNo = params.get("application_no");

            if (!appNo) {
                alert("Application number not found");
                return;
            }

            const res = await API.post(PAYMENT_VERIFY_URL, {
                application_id: appNo,
            });

            console.log("Verify response:", res.data);

            // Refresh payment details after verification
            await fetchPaymentDetails(appNo);

            alert("Payment verification completed");

        } catch (error) {
            console.error("Verification error:", error);
            alert("Verification failed. Please try again.");
        }
    };



    if (loading) {
        return <h3 style={{ textAlign: "center" }}>Loading payment details...</h3>;
    }



    return (
        <div className="page">
            <div className="card">

                {/* ── Header ── */}
                <div className="header">
                    <div className="header-title">Intrested Party</div>
                    <div className="header-sub">Land registration form — Assam Revenue Dept.</div>
                </div>

                {/* ── Body ── */}
                <div className="body">

                    {/* Status banner */}
                    <div className="status-banner">
                        <div className="status-icon-wrap">⏳</div>
                        <div className="status-text">
                            <h2>Payment Pending — Awaiting Bank Response</h2>
                            <p>
                                Your payment has been submitted and is currently being processed by <strong>{payment.bank}</strong>.
                                Please do not refresh or close this page. This usually takes 2 – 5 minutes.
                            </p>
                        </div>
                        <div className="status-badge">
                            <span className="badge-dot" /> Pending
                        </div>
                    </div>

                    {/* Applicant Details */}
                    <div className="section-head">👤 Applicant Details</div>
                    <div className="info-card">
                        <div className="info-field">
                            <label>Name in Aadhaar</label>
                            <span>{payment.name}</span>
                        </div>
                        <div className="info-field">
                            <label>Phone No.</label>
                            <span>{payment.phone}</span>
                        </div>
                        <div className="info-field">
                            <label>Address</label>
                            <span>{payment.address}</span>
                        </div>
                    </div>

                    {/* Payment Details */}
                    <div className="section-head">💳 Payment Details</div>
                    <div className="detail-grid">
                        <div className="detail-box">
                            <label>Application No.</label>
                            <span className="txn">{payment.application_no}</span>
                        </div>
                        <div className="detail-box">
                            <label>Amount</label>
                            <span className="amount">{payment.amount}</span>
                        </div>
                        <div className="detail-box">
                            <label>Transaction ID</label>
                            <span className="txn">{payment.txnId}</span>
                        </div>
                        <div className="detail-box">
                            <label>Service</label>
                            <span>{payment.service}</span>
                        </div>
                        <div className="detail-box">
                            <label>Date</label>
                            <span>{payment.date}</span>
                        </div>
                        <div className="detail-box">
                            <label>Bank</label>
                            <span>{payment.bank}</span>
                        </div>
                        <div className="detail-box">
                            <label>Time Elapsed</label>
                            <span style={{ fontFamily: "monospace", fontSize: 18, color: "#2d6a3f" }}>{fmt(elapsed)}</span>
                        </div>
                    </div>

                    {/* Processing Steps */}
                    <div className="steps-wrap">
                        <div className="section-head">📋 Processing Status</div>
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

                    {/* Actions */}
                    <div className="actions">
                        <button className="btn-primary" onClick={verifyPayment}>
                            🔄 Refresh Status
                        </button>
                        <button className="btn-ghost" onClick={() => alert("Support: 1800-XXX-XXXX")}>
                            Contact Support
                        </button>
                        <button className="btn-ghost" onClick={() => window.print()}>
                            Print Receipt
                        </button>
                    </div>

                    <p className="footer-note">
                        Do not press Back or Refresh your browser. If your payment was deducted but status
                        remains pending, it will auto-reconcile within 24 hours.
                    </p>

                </div>
            </div>
        </div>
    );

}