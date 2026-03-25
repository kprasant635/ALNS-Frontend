import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "../assets/css/PaymentSuccessPage.css";
import API from "../services/alnsApi";
import paymentIcon from "../assets/payment-icon.svg";
import registrationIcon from "../assets/registration-icon.svg"; // ← for Recorded Pattadar
import { generateAlnsPdf } from "../assets/js/alns-pdf-generator";



// ─── Config per type ──────────────────────────────────────────────────────────
const PAGE_CONFIG = {
    "interested-party": {
        apiEndpoint: (id) => `alns/interested-party/${encodeURIComponent(id)}`,
        registeredAs: "Interested Party",
        subtitle: "You have been registered as an",
        successTitle: "Payment Was Successful",
        successBadge: "Payment Successful",
        actionLabel: "Download Acknowledgement",
        columns: ["#", "District", "Circle", "Village", "Patta Number", "Patta Type", "Dag No.", "Relations"],
        renderRow: (parcel, index) => (
            <tr key={parcel.id} className="ps-table__row">
                <td className="ps-table__index">{index + 1}</td>
                <td>{parcel.location?.dist_name}</td>
                <td>{parcel.location?.cir_name}</td>
                <td>{parcel.location?.village_name}</td>
                <td><span className="ps-tag">{parcel.patta_details?.patta_no}</span></td>
                <td>{parcel.patta_details?.patta_type}</td>
                <td><span className="ps-tag ps-tag--outline">{parcel.patta_details?.dag_no}</span></td>
                <td>{parcel.relation?.relation_name}</td>
            </tr>
        ),
        getPdfRow: (parcel, index) => [
            index + 1,
            parcel.location?.dist_name || "",
            parcel.location?.cir_name || "",
            parcel.location?.village_name || "",
            parcel.patta_details?.patta_no || "",
            parcel.patta_details?.patta_type || "",
            parcel.patta_details?.dag_no || "",
            parcel.relation?.relation_name || "",
        ],
    },
    "recorded-pattadar": {
        apiEndpoint: (id) => `alns/acknowledgement-details-rp/${encodeURIComponent(id)}`,
        registeredAs: "Recorded Pattadar",
        subtitle: "You have been successfully recorded as a",
        successTitle: "Registration Was Successful",
        successBadge: "Registration Successful",
        actionLabel: "Download Acknowledgement",
        columns: ["#", "District", "Circle", "Village", "Patta Number", "Patta Type", "Pattadar Name", "Relations"],
        renderRow: (parcel, index) => (
            <tr key={parcel.id} className="ps-table__row">
                <td className="ps-table__index">{index + 1}</td>
                <td>{parcel.location?.dist_name}</td>
                <td>{parcel.location?.cir_name}</td>
                <td>{parcel.location?.village_name}</td>
                <td><span className="ps-tag">{parcel.patta_details?.patta_no}</span></td>
                <td>{parcel.patta_details?.patta_type}</td>
                <td>{parcel.patta_details?.pattadar_name}</td>
                <td>{parcel.relation?.relation_name}</td>
            </tr>
        ),
        getPdfRow: (parcel, index) => [
            index + 1,
            parcel.location?.dist_name || "",
            parcel.location?.cir_name || "",
            parcel.location?.village_name || "",
            parcel.patta_details?.patta_no || "",
            parcel.patta_details?.patta_type || "",
            parcel.patta_details?.pattadar_name || "",
            parcel.relation?.relation_name || "",
        ],
    },
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function PaymentSuccessPage() {
    const params = new URLSearchParams(window.location.search);
    const urlAppNo = params.get("application_no");

    const location = useLocation();
    const { applicationId, type = "interested-party" } = location.state ?? {};

    // ✅ correct priority
    const finalAppId =
        type === "interested-party"
            ? urlAppNo || localStorage.getItem("application_no")
            : applicationId;
    const config = PAGE_CONFIG[type] ?? PAGE_CONFIG["interested-party"];

    const [parcels, setParcels] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const applicationNo = params.get("application_no");

        if (applicationNo) {
            localStorage.setItem("application_no", applicationNo);

            // ✅ keep route, remove query
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, []);

    // useEffect(() => {
    //     if (!applicationId) return;
    //     const fetchDetails = async () => {
    //         setLoading(true);
    //         setError(null);
    //         try {
    //             const res = await API.get(config.apiEndpoint(applicationId));
    //             // const res = await API.get(config.apiEndpoint(applicationId));
    //             setParcels(res.data.data.land_parcels || []);
    //         } catch (err) {
    //             console.error(err);
    //             setError("Failed to load land parcel details.");
    //         } finally {
    //             setLoading(false);
    //         }
    //     };
    //     fetchDetails();
    // }, [applicationId, config]);
    useEffect(() => {
        if (!finalAppId) return;

        const fetchDetails = async () => {
            setLoading(true);
            setError(null);
            try {

                const res = await API.get(config.apiEndpoint(finalAppId));
                setParcels(res.data.data.land_parcels || []);
            } catch (err) {
                console.error(err);
                setError("Failed to load land parcel details.");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [finalAppId, config]);

    const handleDownload = async () => {
        setDownloading(true);
        try {
            await generateAlnsPdf({ applicationId, config, parcels, type });
        } catch (err) {
            // console.error("PDF generation failed:", err);
            alert("Failed to generate PDF. Please try again.");
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="ps-page">
            <div className="ps-bg-circle ps-bg-circle--1" />
            <div className="ps-bg-circle ps-bg-circle--2" />

            <div className="ps-card">

                {/* ── Header Banner ── */}
                <div className="ps-header">
                    <div className="ps-header__deco ps-header__deco--a" />
                    <div className="ps-header__deco ps-header__deco--b" />

                    <div className="ps-header__inner">
                        <div className="ps-icon-wrap">
                            <img
                                src={type === "recorded-pattadar" ? registrationIcon : paymentIcon}
                                alt={config.successBadge}
                            />
                        </div>
                        <div className="ps-header__text">
                            <div className="ps-success-badge">
                                <span className="ps-success-badge__dot" />
                                {config.successBadge}
                            </div>
                            <h1 className="ps-title">{config.successTitle}</h1>
                            <p className="ps-subtitle">
                                {config.subtitle}{" "}
                                <span className="ps-highlight">{config.registeredAs}</span>{" "}
                                for the following land parcel
                            </p>
                        </div>
                    </div>

                    {finalAppId && (
                        <div className="ps-app-id">
                            <span className="ps-app-id__label">Application ID</span>
                            <span className="ps-app-id__value">#{finalAppId}</span>
                        </div>
                    )}
                </div>

                {/* ── Divider ── */}
                <div className="ps-divider">
                    <span className="ps-divider__label">Land Parcel Details</span>
                </div>

                {/* ── Table ── */}
                <div className="ps-table-section">
                    <div className="ps-table-wrap">
                        <table className="ps-table">
                            <thead>
                                <tr>
                                    {config.columns.map((col) => (
                                        <th key={col}>{col}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={config.columns.length} className="ps-table__empty">
                                        <div className="ps-empty-state">Loading...</div>
                                    </td></tr>
                                ) : error ? (
                                    <tr><td colSpan={config.columns.length} className="ps-table__empty">
                                        <div className="ps-empty-state">{error}</div>
                                    </td></tr>
                                ) : parcels.length === 0 ? (
                                    <tr><td colSpan={config.columns.length} className="ps-table__empty">
                                        <div className="ps-empty-state">
                                            <svg width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <span>No land parcels found</span>
                                        </div>
                                    </td></tr>
                                ) : (
                                    parcels.map((parcel, index) => config.renderRow(parcel, index))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {parcels.length > 0 && (
                        <div className="ps-table-footer">
                            <span>{parcels.length} parcel{parcels.length !== 1 ? "s" : ""} registered</span>
                        </div>
                    )}
                </div>

                {/* ── Action ── */}
                <div className="ps-actions">
                    <button
                        className="ps-download-btn"
                        onClick={handleDownload}
                        disabled={downloading || loading || parcels.length === 0}
                    >
                        {downloading ? (
                            <>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                    style={{ animation: "spin 1s linear infinite" }}>
                                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                </svg>
                                Generating PDF...
                            </>
                        ) : (
                            <>
                                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"
                                    strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                Download Acknowledgement
                            </>
                        )}
                    </button>
                </div>

            </div>

            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .ps-download-btn:disabled { opacity: 0.6; cursor: not-allowed; }
            `}</style>
        </div>
    );
}