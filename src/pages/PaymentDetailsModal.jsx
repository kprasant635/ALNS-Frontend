import React, { useState, useEffect } from "react";
import API, { PAYMENT_CREATE_ORDER_URL } from "../services/alnsApi";
import "../assets/css/PaymentDetailsModal.css";

/**
 * PaymentDetailsModal — e-GRAS Assam Govt Payment Gateway
 *
 * Props:
 *   applicationId : string | number   — shown in header subtitle
 *   amount        : number            — total payable e.g. 3000
 *   breakdown     : Array<{ label: string, value: number }>
 *   grasUrl       : string            — redirect URL returned by /payment/create-order
 *   onClose       : () => void
 *
 * Flow:
 *   1. User clicks "Pay Now via e-GRAS"
 *   2. Frontend calls POST /payment/initiate-gras to get a confirmed redirect URL
 *      (skipped if grasUrl was already provided by create-order)
 *   3. Browser is redirected → window.location.href = gras_url
 *   4. User pays on the official e-GRAS portal
 *   5. e-GRAS redirects back to your return_url (configured on backend)
 *   6. Backend verifies & marks payment complete
 */
const PaymentDetailsModal = ({
    applicationId,
    paymentData,
    onClose,
}) => {
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [loadingDetails, setLoadingDetails] = useState(true);
    const [amount, setAmount] = useState(0);
    const [transaction_ref, setTransactionref] = useState(0);
    const [breakdown, setBreakdown] = useState([]);


    useEffect(() => {
        const fetchDetails = async () => {
            try {
                

                // const res = await API.get("alns-payment/get-payment-details");
                const res = await API.post("/alns-payment/get-payment-details", {
                    application_id: applicationId,
                    transaction_ref: paymentData
                });

                // console.log("paymentData----", res.data.transactionref);
                // return;

                // Update existing props-style state
                setTransactionref(res.data.transactionref);
                setAmount(res.data.amount);
                setBreakdown(res.data.breakdown || []);
            } catch (err) {
                setError("Unable to load payment details.");
            } finally {
                setLoadingDetails(false);
            }
        };

        fetchDetails();
    }, [applicationId, paymentData]);

    // ── Indian number formatting ───────────────────────────────────────────
    const fmt = (n) => new Intl.NumberFormat("en-IN").format(n);

    // ── Redirect to e-GRAS ────────────────────────────────────────────────
    const handlePayNow = async () => {
        if (processing) return;

        setProcessing(true);
        setError("");

        try {
            // const res = await API.post("/alns-payment/create-order", {
            //     application_id: applicationId,
            // });

            const form = document.createElement("form");
            form.method = "POST";
            form.action = PAYMENT_CREATE_ORDER_URL;

            // application_id
            const input = document.createElement("input");
            input.type = "hidden";
            input.name = "transaction_ref";
            input.value = transaction_ref;

            form.appendChild(input);

            document.body.appendChild(form);
            form.submit();


            // console.log("FULL RESPONSE:", res.data);

            // const responseData = res.data[0].data;
            // console.log("FULL RESPONSE-new:", responseData);
            // if (!responseData) {
            //     throw new Error("Invalid response structure");
            // }

            // const action = responseData.action;
            // const formData = responseData.data;

            // if (!action || !formData) {
            //     throw new Error("Missing action or form data");
            // }

            // const form = document.createElement("form");
            // form.method = "POST";
            // form.action = action;

            // Object.keys(formData).forEach((key) => {
            //     const input = document.createElement("input");
            //     input.type = "hidden";
            //     input.name = key;
            //     input.value = formData[key];
            //     form.appendChild(input);
            // });

            // document.body.appendChild(form);
            // form.submit();

        } catch (err) {
            console.error("Payment Error:", err);
            setError("Failed to initiate payment.");
            setProcessing(false);
        }
    };

    return (
        <div
            className="pdm-overlay"
            onClick={(e) => !processing && e.target === e.currentTarget && onClose()}
        >
            <div className="pdm-box">

                {/* ── Header ──────────────────────────────────────────────────── */}
                <div className="pdm-header">
                    <div className="pdm-header-left">
                        <div className="pdm-header-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                                stroke="rgba(255,255,255,0.92)" strokeWidth="2.2">
                                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                                <line x1="1" y1="10" x2="23" y2="10" />
                            </svg>
                        </div>
                        <h2 className="pdm-title">Payment Details</h2>
                        <p className="pdm-subtitle">Application #{applicationId}</p>
                    </div>

                    <button className="pdm-close-btn"
                        onClick={!processing ? onClose : undefined}
                        disabled={processing}
                        aria-label="Close">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2.5">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* ── Body ────────────────────────────────────────────────────── */}
                <div className="pdm-body">

                    {/* ── Total amount card ────────────────────────────────────── */}
                    <div className="pdm-amount-card">
                        <div className="pdm-amount-label">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                stroke="#2d5a42" strokeWidth="2.5">
                                <line x1="12" y1="1" x2="12" y2="23" />
                                <path d="M17 5H9.5a3.5 3.5 0 100 7h5a3.5 3.5 0 110 7H6" />
                            </svg>
                            Total Amount Payable
                        </div>
                        <div className="pdm-amount-value">
                            <span className="pdm-rupee">₹</span>
                            {fmt(amount)}
                        </div>
                        <p className="pdm-amount-note">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                stroke="#4b7a5e" strokeWidth="2.2">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 8v4M12 16h.01" />
                            </svg>
                            Proceed to payment via e-GRAS to complete your transaction
                        </p>
                    </div>

                    {/* ── Fee breakdown ─────────────────────────────────────────── */}
                    {breakdown.length > 0 && (
                        <div className="pdm-breakdown">
                            <div className="pdm-breakdown-header">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="2.5">
                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                </svg>
                                Fee Breakdown
                            </div>
                            {breakdown.map((row, i) => (
                                <div className="pdm-breakdown-row" key={i}>
                                    <span className="pdm-breakdown-key">{row.label}</span>
                                    <span className="pdm-breakdown-val">₹{fmt(row.value)}</span>
                                </div>
                            ))}
                            <div className="pdm-breakdown-row total">
                                <span className="pdm-breakdown-key">Total Payable</span>
                                <span className="pdm-breakdown-val">₹{fmt(amount)}</span>
                            </div>
                        </div>
                    )}

                    {/* ── e-GRAS gateway badge ──────────────────────────────────── */}
                    <div className="pdm-gateway">
                        <div className="pdm-gateway-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                                stroke="#2d5a42" strokeWidth="2.2">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            </svg>
                        </div>
                        <div className="pdm-gateway-text">
                            <div className="pdm-gateway-label">Payment Gateway</div>
                            <div className="pdm-gateway-name">e-GRAS — Govt. of Assam Receipt Portal</div>
                        </div>
                        <div className="pdm-gateway-secure">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="2.5">
                                <path d="M20 6L9 17l-5-5" />
                            </svg>
                            Secure
                        </div>
                    </div>

                    {/* ── 3-step flow explanation ───────────────────────────────── */}
                    <div className="pdm-steps">
                        <div className="pdm-step">
                            <div className="pdm-step-num">1</div>
                            <div className="pdm-step-text">
                                Click <strong>Pay Now</strong> to be redirected to the e-GRAS portal
                            </div>
                        </div>
                        <div className="pdm-step-arrow">›</div>
                        <div className="pdm-step">
                            <div className="pdm-step-num">2</div>
                            <div className="pdm-step-text">
                                Complete payment on the official Govt. of Assam e-GRAS portal
                            </div>
                        </div>
                        <div className="pdm-step-arrow">›</div>
                        <div className="pdm-step">
                            <div className="pdm-step-num">3</div>
                            <div className="pdm-step-text">
                                You'll be redirected back automatically and your account will be activated
                            </div>
                        </div>
                    </div>

                    {/* ── Error message ─────────────────────────────────────────── */}
                    {error && (
                        <div className="pdm-error">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="2.5">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 8v4M12 16h.01" />
                            </svg>
                            {error}
                        </div>
                    )}

                    {/* ── Pay button ────────────────────────────────────────────── */}
                    <button
                        className="pdm-pay-btn"
                        onClick={handlePayNow}
                        disabled={processing}
                    >
                        {processing ? (
                            <>
                                <span className="btn-spinner" />
                                Redirecting to e-GRAS…
                            </>
                        ) : (
                            <>
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="2.5">
                                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                                    <line x1="1" y1="10" x2="23" y2="10" />
                                </svg>
                                Pay Now via e-GRAS &nbsp;₹{fmt(amount)}
                                <div className="pdm-pay-btn-arrow">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2.5">
                                        <path d="M5 12h14M12 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </>
                        )}
                    </button>

                    {/* ── Footer secure note ────────────────────────────────────── */}
                    <div className="pdm-secure-note">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2.5">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0110 0v4" />
                        </svg>
                        Secured by Government of Assam — e-GRAS Official Portal
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PaymentDetailsModal;