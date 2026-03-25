import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API, { PAYMENT_CREATE_ORDER_URL } from "../services/alnsApi";
import "../assets/css/PaymentFailedPage.css";



const STEPS = [
    { key: "a", label: "Payment\nInitiated", status: "done", icon: "✓" },
    { key: "b", label: "Bank\nProcessing", status: "failed", icon: "✕" },
    { key: "c", label: "Verification", status: "pending", icon: "3" },
    { key: "d", label: "Confirmed", status: "pending", icon: "4" },
];

export default function PaymentFailed() {
    const location = useLocation();
    const navigate = useNavigate();
    const [toast, setToast] = useState(false);
    const [loading, setLoading] = useState(true);
    const [retrying, setRetrying] = useState(false);
    const [payment, setPayment] = useState({
        name: "",
        phone: "",
        address: "",
        appNo: "",
        amount: "",
        txnId: "",
        service: "",
        date: "",
        bank: "",
        reason: "",
        errCode: "",
    });

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const appNo = params.get("application_no");

        if (appNo) {
            fetchPaymentDetails(appNo);
        } else {
            setLoading(false);
        }
    }, [location]);

    const fetchPaymentDetails = async (appNo) => {
        try {
            const res = await API.get("/alns-payment/payment/details", {
                params: { application_id: appNo },
            });

            const data = res.data.data;
            console.log("Payment failed details:", data);

            setPayment({
                name: data.name || "NA",
                phone: data.mobile_no || "NA",
                address: data.address || "NA",
                appNo: data.application_no || "NA",
                amount: `₹ ${Number(data.amount).toLocaleString("en-IN")}`,
                txnId: data.transaction_no || "NA",
                service: data.service_name || "ALNS Service",
                date: data.date || new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
                bank: data.bank_name || "Bank",
                reason: data.failure_reason || "Transaction declined by bank — insufficient funds or incorrect details.",
                errCode: data.error_code || "ERR-4021",
            });

        } catch (error) {
            console.log("Error fetching payment failed details", error);
            // Set default failed state
            setPayment(prev => ({
                ...prev,
                reason: "Unable to load payment details. Please contact support.",
                errCode: "ERR-5001",
            }));
        } finally {
            setLoading(false);
        }
    };

    const copyTxn = () => {
        navigator.clipboard.writeText(payment.txnId).catch(() => { });
        setToast(true);
        setTimeout(() => setToast(false), 2000);
    };

    const retryPayment = async () => {

        if (retrying) return;

        setRetrying(true);

        try {

            const params = new URLSearchParams(location.search);
            const appNo = params.get("application_no");

            if (!appNo) {
                alert("Application number not found");
                return;
            }

            // 1️⃣ First API
            const firstRes = await API.post("/alns-payment/create-payment-order", {
                application_no: appNo,
                type: 1
            });

            console.log("First API response:", firstRes.data.data['application_no']);

            const responseData = firstRes.data.data['transaction_ref'];

            if (!responseData) {
                throw new Error("Invalid response");
            }

            // alert("Payment order created. Redirecting to payment page...");

            const form = document.createElement("form");
            form.method = "POST";
            form.action = PAYMENT_CREATE_ORDER_URL;

            // application_id
            const input = document.createElement("input");
            input.type = "hidden";
            input.name = "transaction_ref";
            input.value = responseData;

            form.appendChild(input);

            document.body.appendChild(form);
            form.submit();


        } catch (error) {

            console.error("Retry payment error:", error);

            alert("Payment retry failed");

        } finally {

            setRetrying(false);

        }

    };

    const backToApplication = () => {
        // Navigate back to main services page
        navigate("/alns-services");
    };

    if (loading) {
        return (
            <div style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#f0eeea",
                fontFamily: "'Inter', sans-serif"
            }}>
                <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "24px", marginBottom: "10px" }}>⏳</div>
                    <div>Loading payment details...</div>
                </div>
            </div>
        );
    }

    return (
        <>

            <div className="page">
                <div className="card">

                    {/* ── Header ── */}
                    <div className="header">
                        <div className="header-title">Intrested Party</div>
                        <div className="header-sub">Land registration form — Assam Revenue Dept.</div>
                    </div>

                    {/* ── Body ── */}
                    <div className="body">

                        {/* Failed Banner */}
                        <div className="fail-banner">
                            <div className="fail-icon-wrap">✕</div>
                            <div className="fail-text">
                                <h2>Payment Failed — Transaction Unsuccessful</h2>
                                <p>
                                    Your payment could not be processed by <strong>{payment.bank}</strong>.
                                    No amount has been deducted. If any amount was deducted, it will be refunded within 5–7 working days.
                                </p>
                            </div>
                            <div className="fail-badge">
                                <span className="fail-dot" /> Failed
                            </div>
                        </div>

                        {/* Error Reason */}
                        <div className="reason-box">
                            <span>⚠ {payment.reason}</span>
                            <span className="reason-code">{payment.errCode}</span>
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
                                <span className="txn">{payment.appNo}</span>
                            </div>
                            <div className="detail-box">
                                <label>Amount</label>
                                <span className="amount">{payment.amount}</span>
                            </div>
                            <div className="detail-box">
                                <label>Transaction ID</label>
                                <span
                                    className="txn"
                                    style={{ cursor: "pointer" }}
                                    onClick={copyTxn}
                                    title="Click to copy"
                                >
                                    {payment.txnId} ⎘
                                </span>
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
                        </div>

                        {/* Processing Steps */}
                        <div className="steps-wrap">
                            <div className="section-head">📋 Transaction Status</div>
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
                                <span>Check your bank account — ensure sufficient balance and that your card/UPI is active.</span>
                            </div>
                            <div className="next-item">
                                <span className="next-num">2</span>
                                <span>Retry the payment using the <strong>Retry Payment</strong> button below. Your application data is saved.</span>
                            </div>
                            <div className="next-item">
                                <span className="next-num">3</span>
                                <span>If the issue persists, contact support with your Transaction ID <strong>{payment.txnId}</strong>.</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="actions">
                            <button className="btn-danger" onClick={retryPayment} disabled={retrying}>
                                {retrying ? "Redirecting..." : "🔄 Retry Payment"}
                            </button>
                            <button className="btn-primary" onClick={backToApplication}>
                                ← Back to Application
                            </button>
                            <button className="btn-ghost" onClick={() => alert("Support: 1800-XXX-XXXX")}>
                                Contact Support
                            </button>
                        </div>

                        <p className="footer-note">
                            Your application data is safe and has not been lost. If any amount was deducted, it will be
                            automatically refunded to your account within 5–7 working days.
                        </p>

                    </div>
                </div>
            </div>

            {toast && <div className="toast">Transaction ID copied!</div>}
        </>
    );
}