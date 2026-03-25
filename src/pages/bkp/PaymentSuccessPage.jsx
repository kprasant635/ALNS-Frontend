import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "../assets/css/PaymentSuccessPage.css";
import API from "../services/alnsApi";
import paymentIcon from "../assets/payment-icon.svg";

// ─── Config per type ──────────────────────────────────────────────────────────
const PAGE_CONFIG = {
    "interested-party": {
        apiEndpoint: (id) => `alns/interested-party/${encodeURIComponent(id)}`,
        registeredAs: "Interested Party",
        subtitle: "You have been registered as an",
        columns: ["#", "District", "Circle", "Village", "Patta Number", "Patta Type", "Dag No.", "Relations"],
        renderRow: (parcel, index) => (
            <tr key={parcel.id} className="ps-table__row">
                <td className="ps-table__index">{index + 1}</td>
                <td>{parcel.location?.dist_name?.as} ({parcel.location?.dist_name?.en})</td>
                <td>{parcel.location?.cir_name}</td>
                <td>{parcel.location?.village_name}</td>
                <td><span className="ps-tag">{parcel.patta_details?.patta_no}</span></td>
                <td>{parcel.patta_details?.patta_type}</td>
                <td><span className="ps-tag ps-tag--outline">{parcel.patta_details?.dag_no}</span></td>  {/* Dag No. */}
                <td>{parcel.relation?.relation_name}</td>
            </tr>
        ),
    },
    "recorded-pattadar": {
        apiEndpoint: (id) => `alns/acknowledgement-details-rp/${encodeURIComponent(id)}`,
        registeredAs: "Recorded Pattadar",
        subtitle: "You have been recorded as a",
        columns: ["#", "District", "Circle", "Village", "Patta Number", "Patta Type", "Pattadar Name", "Relations"],
        renderRow: (parcel, index) => (
            <tr key={parcel.id} className="ps-table__row">
                <td className="ps-table__index">{index + 1}</td>
                <td>{parcel.location?.dist_name}</td>
                <td>{parcel.location?.cir_name}</td>
                <td>{parcel.location?.village_name}</td>
                <td><span className="ps-tag">{parcel.patta_details?.patta_no}</span></td>
                <td>{parcel.patta_details?.patta_type}</td>
                <td>{parcel.patta_details?.pattadar_name}</td>  {/* 🆕 Pattadar Name */}
                <td>{parcel.relation?.relation_name}</td>
            </tr>
        ),
    },
};

export default function PaymentSuccessPage() {
    const location = useLocation();
    const { applicationId, type = "interested-party" } = location.state ?? {};

    const config = PAGE_CONFIG[type] ?? PAGE_CONFIG["interested-party"];

    const [parcels, setParcels] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!applicationId) return;

        const fetchDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await API.get(config.apiEndpoint(applicationId));
                setParcels(res.data.data.land_parcels || []);
            } catch (err) {
                console.error(err);
                setError("Failed to load land parcel details.");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [applicationId, config]);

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
                            <img src={paymentIcon} alt="Payment" />
                        </div>
                        <div className="ps-header__text">
                            <div className="ps-success-badge">
                                <span className="ps-success-badge__dot" />
                                Payment Successful
                            </div>
                            <h1 className="ps-title">Payment Was Successful</h1>
                            <p className="ps-subtitle">
                                {config.subtitle}{" "}
                                <span className="ps-highlight">{config.registeredAs}</span>{" "}
                                for the following land parcel
                            </p>
                        </div>
                    </div>

                    {applicationId && (
                        <div className="ps-app-id">
                            <span className="ps-app-id__label">Application ID</span>
                            <span className="ps-app-id__value">#{applicationId}</span>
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
                            {/* ── Table Headers ── */}
                            <thead>
                                <tr>
                                    {config.columns.map((col) => (
                                        <th key={col}>{col}</th>
                                    ))}
                                </tr>
                            </thead>

                            {/* ── Table Body ── */}
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={config.columns.length} className="ps-table__empty">
                                            <div className="ps-empty-state">Loading...</div>
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td colSpan={config.columns.length} className="ps-table__empty">
                                            <div className="ps-empty-state">{error}</div>
                                        </td>
                                    </tr>
                                ) : parcels.length === 0 ? (
                                    <tr>
                                        <td colSpan={config.columns.length} className="ps-table__empty">
                                            <div className="ps-empty-state">
                                                <svg width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <span>No land parcels found</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    parcels.map((parcel, index) => config.renderRow(parcel, index)) // 🆕 dynamic row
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
                    <button className="ps-download-btn">
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Download Acknowledgement
                    </button>
                </div>

            </div>
        </div>
    );
}