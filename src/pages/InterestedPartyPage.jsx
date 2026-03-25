import { useState } from "react";
import Select from "react-select";
import CreateUsernameModal from "./CreateUsernameModal";
import { useInterestedParty, RELATIONS } from "../hooks/useInterestedParty";
import "../assets/css/InterestedPartyPage.css";

// ── Reusable Section Header ───────────────────────────────────
function SectionHeader({ icon, title, subtitle }) {
    return (
        <div className="ip-section-header">
            <div className="ip-section-label">{icon}{title}
                {subtitle && <span className="highlight-text">{subtitle}</span>}
            </div>
            <div className="ip-section-divider" />
        </div>
    );
}

// ── OTP Panel ─────────────────────────────────────────────────
function OtpPanel({ otpDigits, verifyError, resendTimer, otpLoading, handleOtpKey, handleVerify, handleResend, phone }) {
    return (
        <div className="otp-panel">
            <div className="otp-panel-left">
                <div className="ip-field" style={{ marginBottom: 10 }}>
                    <label>Enter OTP</label>
                    <div className="otp-input-row">
                        {otpDigits.map((d, i) => (
                            <input key={i} id={`otp-${i}`}
                                className={`otp-digit${verifyError ? " otp-err" : ""}`}
                                maxLength={1} value={d}
                                onChange={e => handleOtpKey(i, e.target.value)}
                                onKeyDown={e => { if (e.key === "Backspace" && !d && i > 0) document.getElementById(`otp-${i - 1}`)?.focus(); }}
                            />
                        ))}
                    </div>
                    {verifyError && <div className="otp-error-msg">Please enter all 6 digits</div>}
                </div>
                <button className="verify-btn" onClick={handleVerify} disabled={otpLoading}>
                    {otpLoading ? "Verifying..." : "Verify OTP"}
                </button>
            </div>
            <div className="otp-panel-right">
                <div className="otp-sent-msg">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92" /></svg>
                    OTP sent to +91 {phone}
                </div>
                <div className="otp-resend">Didn't receive it?{" "}
                    <button className={`resend-link${resendTimer > 0 ? " disabled" : ""}`} onClick={handleResend}>
                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Saved Parcels Table ───────────────────────────────────────
function ParcelTable({ savedParcels, districts, circles, villages, pattaTypes, getLabel, removeParcel, showForm, handleAddMore }) {
    return (
        <div className="parcel-list-box">
            <div className="parcel-list-top">
                <div className="parcel-list-title">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2d5a42" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg>
                    Land Parcel Added <span className="count-badge">{savedParcels.length}</span>
                </div>
                {!showForm && (
                    <button className="add-more-btn" onClick={handleAddMore}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
                        Add More Land Parcel
                    </button>
                )}
            </div>
            <table className="parcel-table">
                <thead>
                    <tr>
                        <th>District</th><th>Circle</th><th>Village</th>
                        <th>Patta Number</th><th>Patta Type</th><th>Dag No.</th>
                        <th>Relations</th><th>Remark</th><th></th>
                    </tr>
                </thead>
                <tbody>
                    {savedParcels.map(p => (
                        <tr key={p.id}>
                            <td><span className="d-badge">{getLabel(districts, p.dist_code)}</span></td>
                            <td>{getLabel(circles, p.cir_code)}</td>
                            <td>{getLabel(villages, p.vill_townprt_code)}</td>
                            <td style={{ fontWeight: 600 }}>{p.patta_no}</td>
                            <td>{getLabel(pattaTypes, p.patta_type)}</td>
                            <td style={{ fontWeight: 600 }}>{p.dagNo}</td>
                            <td style={{ maxWidth: 140, color: "#4b5563", fontSize: 12 }}>{getLabel(RELATIONS, p.relation_code)}</td>
                            <td style={{ maxWidth: 160, color: "#6b7280", fontSize: 12, fontStyle: p.remark ? "normal" : "italic" }}>
                                {p.remark || <span style={{ color: "#d1c5bb" }}>—</span>}
                            </td>
                            <td>
                                <button className="rm-btn" onClick={() => removeParcel(p.id)} title="Remove">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// ── Add Parcel Form ───────────────────────────────────────────
function ParcelForm({ draft, setDraft, draftError, setDraftError, fe, upDraft, districts, circles, villages, pattaTypes, pattaNos, savedParcels, setShowForm, handleSave }) {
    return (
        <div className="parcel-form">
            <div className="parcel-form-title">
                {savedParcels.length === 0 ? "Add Land Parcel" : "Add Another Land Parcel"}
            </div>
            {draftError && <div className="form-error-msg">⚠ Please fill in all required fields before saving.</div>}

            <div className="ip-input-row cols-3">
                <div className={`ip-field${fe("dist_code")}`}>
                    <label>District</label>
                    <Select options={districts}
                        value={districts.find(d => d.value === draft.dist_code) || null}
                        onChange={s => upDraft("dist_code", s?.value || "")}
                        placeholder="Select District" className="ip-react-select" classNamePrefix="iprs" />
                </div>
                <div className={`ip-field${fe("cir_code")}`}>
                    <label>Circle</label>
                    <Select options={circles}
                        value={circles.find(c => c.value === draft.cir_code) || null}
                        onChange={s => { setDraft(p => ({ ...p, cir_code: s?.value || "", subdiv_code: s?.subdiv_code || "", mouza_pargona_code: s?.mouza_pargona_code || "" })); setDraftError(false); }}
                        placeholder="Select Circle" isDisabled={!draft.dist_code} className="ip-react-select" classNamePrefix="iprs" />
                </div>
                <div className={`ip-field${fe("vill_townprt_code")}`}>
                    <label>Village</label>
                    <Select options={villages}
                        value={villages.find(v => v.value === draft.vill_townprt_code) || null}
                        onChange={s => { setDraft(p => ({ ...p, vill_townprt_code: s?.value || "", lot_no: s?.lot_no || "", subdiv_code: s?.subdiv_code || "", mouza_pargona_code: s?.mouza_pargona_code || "", uuid: s?.uuid || "" })); setDraftError(false); }}
                        isDisabled={!draft.cir_code} placeholder="Select Village" className="ip-react-select" classNamePrefix="iprs" />
                </div>
            </div>

            <div className="ip-input-row cols-3">
                <div className={`ip-field${fe("patta_type")}`}>
                    <label>Patta Type</label>
                    <Select options={pattaTypes}
                        value={pattaTypes.find(p => p.value === draft.patta_type) || null}
                        onChange={s => upDraft("patta_type", s?.value || "")}
                        isDisabled={!draft.vill_townprt_code} placeholder="Select Patta Type" className="ip-react-select" classNamePrefix="iprs" />
                </div>
                <div className={`ip-field${fe("patta_no")}`}>
                    <label>Patta No</label>
                    <Select options={pattaNos}
                        value={pattaNos.find(p => p.value === draft.patta_no) || null}
                        onChange={s => upDraft("patta_no", s?.value || "")}
                        isDisabled={!draft.patta_type} placeholder="Select Patta No" className="ip-react-select" classNamePrefix="iprs" />
                </div>
                <div className="ip-field">
                    <label>Dag No.</label>
                    <input className={`ip-input${fe("dagNo")}`} placeholder="e.g. 12"
                        value={draft.dagNo} onChange={e => upDraft("dagNo", e.target.value)} />
                </div>
            </div>

            <div className={`ip-field${fe("relation_code")}`}>
                <label>Relation</label>
                <select className={`ip-input${fe("relation_code")}`} value={draft.relation_code || ""}
                    onChange={e => upDraft("relation_code", e.target.value)}>
                    <option value="">Select relation</option>
                    {RELATIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
            </div>

            <div className="ip-input-row cols-1" style={{ marginBottom: 0 }}>
                <div className="ip-field">
                    <label>Remark <span style={{ color: "#b5b0a8", fontWeight: 400 }}>(optional)</span></label>
                    <textarea className="ip-input remark-area" rows={3}
                        placeholder="Add any notes or remarks for this parcel..."
                        value={draft.remark} onChange={e => upDraft("remark", e.target.value)} />
                </div>
            </div>

            <div className="parcel-form-actions">
                {savedParcels.length > 0 && (
                    <button className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
                )}
                <button className="save-parcel-btn" onClick={handleSave}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>
                    Save Land Parcel
                </button>
            </div>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────
export default function InterestedParty() {
    const h = useInterestedParty();
    const { showBanner, fadingOut } = useInterestedParty();

    return (
        <div className="ip-root">
            {h.loading && (
                <div className="loading-overlay">
                    <div className="spinner" />
                    <div className="loading-text">Loading…</div>
                </div>
            )}
            <div className="ip-card">
                <div className="ip-header">
                    <div className="ip-title">Interested Party</div>
                    <div className="ip-subtitle">Land registration form — Assam Revenue Dept.</div>
                </div>

                <div className="ip-body">
                    {showBanner && (
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            background: "linear-gradient(135deg, #052e16ee, #14532dee)",
                            border: "1px solid #16a34a55",
                            borderLeft: "3px solid #22c55e",
                            borderRadius: "12px",
                            padding: "12px 16px",
                            marginBottom: "12px",
                            backdropFilter: "blur(10px)",
                            boxShadow: "0 4px 20px #22c55e18",
                            animation: fadingOut ? "fadeOut 0.4s ease forwards" : "slideDown 0.4s ease",
                        }}>
                            {/* Animated checkmark circle */}
                            <div style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "50%",
                                background: "linear-gradient(135deg, #16a34a, #22c55e)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                                boxShadow: "0 2px 12px #22c55e55",
                            }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{
                                    fontSize: "13px",
                                    fontWeight: "700",
                                    color: "#4ade80",
                                    letterSpacing: "0.02em",
                                }}>
                                    Aadhaar Verified Successfully
                                </div>
                                <div style={{
                                    fontSize: "11px",
                                    color: "#86efac",
                                    marginTop: "1px",
                                }}>
                                    Identity confirmed via UIDAI · eKYC Complete
                                </div>
                            </div>

                            {/* Aadhaar logo-like badge */}
                            <div style={{
                                background: "#ffffff12",
                                border: "1px solid #22c55e33",
                                borderRadius: "6px",
                                padding: "4px 8px",
                                fontSize: "10px",
                                fontWeight: "800",
                                color: "#86efac",
                                letterSpacing: "0.08em",
                            }}>
                                eKYC
                            </div>
                        </div>
                    )}
                    {/* ── Applicant ── */}
                    <div className="ip-section">
                        <SectionHeader
                            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>}
                            title="Applicant Details" />
                        <div className="applicant-card">
                            <div className="applicant-field">
                                <label>Name in Aadhaar</label>
                                <span>{h.kycData?.full_name || "-"}</span>
                            </div>

                            <div className="applicant-field">
                                <label>Phone No.</label>
                                <span>{h.kycData?.mobile || "-"}</span>
                            </div>

                            <div className="applicant-field">
                                <label>Address</label>
                                <span>{h.kycData?.address_from_ekyc || "-"}</span>
                            </div>
                        </div>
                    </div>

                    {/* ── Contact Address ── */}
                    <div className="ip-section">
                        <SectionHeader
                            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>}
                            title="Contact Address" />

                        <div className="ip-input-row cols-1">
                            <div className="ip-field"><label>Address Line 1</label>
                                <input className="ip-input" placeholder="Street, locality" value={h.addr1} onChange={e => h.setAddr1(e.target.value)} />
                            </div>
                        </div>
                        <div className="ip-input-row cols-2">
                            <div className="ip-field"><label>Address Line 2</label>
                                <input className="ip-input" placeholder="Area, landmark" value={h.addr2} onChange={e => h.setAddr2(e.target.value)} />
                            </div>
                            <div className="ip-field"><label>Address Line 3</label>
                                <input className="ip-input" placeholder="City, state, PIN" value={h.addr3} onChange={e => h.setAddr3(e.target.value)} />
                            </div>
                        </div>
                        <div className="phone-row">
                            <div className="ip-field"><label>Phone Number</label>
                                <input className="ip-input" placeholder="10-digit mobile number" maxLength={10}
                                    value={h.phone} onChange={e => h.setPhone(e.target.value.replace(/\D/g, ""))} />
                            </div>
                            <button className="otp-btn" onClick={h.handleGetOtp} disabled={h.otpLoading || h.otpVerified}>
                                {h.otpVerified ? "Verified ✓" : h.otpLoading ? "Sending..." : "Get OTP"}
                            </button>
                        </div>

                        {h.otpSent && !h.otpVerified && (
                            <OtpPanel otpDigits={h.otpDigits} verifyError={h.verifyError}
                                resendTimer={h.resendTimer} otpLoading={h.otpLoading}
                                handleOtpKey={h.handleOtpKey} handleVerify={h.handleVerify}
                                handleResend={h.handleResend} phone={h.phone} />
                        )}
                        {h.otpVerified && (
                            <div className="otp-verified-banner">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                Phone number verified successfully
                            </div>
                        )}
                    </div>

                    {/* ── Land Parcels ── */}
                    <div className="ip-section">
                        <SectionHeader
                            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg>}
                            title="Land Parcels" subtitle="(Multiple Land Parcel Can Be Added)" />

                        {h.savedParcels.length > 0 && (
                            <ParcelTable savedParcels={h.savedParcels} districts={h.districts}
                                circles={h.circles} villages={h.villages} pattaTypes={h.pattaTypes}
                                getLabel={h.getLabel} removeParcel={h.removeParcel}
                                showForm={h.showForm} handleAddMore={h.handleAddMore} />
                        )}

                        {h.showForm && (
                            <ParcelForm draft={h.draft} setDraft={h.setDraft}
                                draftError={h.draftError} setDraftError={h.setDraftError}
                                fe={h.fe} upDraft={h.upDraft} loading={h.loading}
                                districts={h.districts} circles={h.circles} villages={h.villages}
                                pattaTypes={h.pattaTypes} pattaNos={h.pattaNos}
                                pattadarNames={h.pattadarNames}  // 🆕
                                savedParcels={h.savedParcels} setShowForm={h.setShowForm}
                                handleSave={h.handleSave} />
                        )}
                    </div>

                    {/* ── Submit ── */}
                    <div style={{ marginTop: 4 }}>
                        {h.formValidationError && (
                            <div className="submit-validation-err">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
                                {h.formValidationError}
                            </div>
                        )}
                        {h.submitError && (
                            <div className="submit-api-err">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /><path d="M12 9v4M12 17h.01" /></svg>
                                <div>
                                    <strong>Submission failed</strong>
                                    <span style={{ display: "block", fontSize: 12, marginTop: 2, fontWeight: 400 }}>{h.submitError}</span>
                                </div>
                                <button className="retry-btn" onClick={h.handleSubmit}>Retry</button>
                            </div>
                        )}
                        {h.submitSuccess ? (
                            <div className="submit-success-banner">
                                <div className="submit-success-icon">
                                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 15, color: "#14532d" }}>Application Submitted Successfully!</div>
                                    <div style={{ fontSize: 13, color: "#16a34a", marginTop: 3 }}>Your Interested Party form has been saved.</div>
                                </div>
                            </div>
                        ) : (
                            <button className="submit-btn" onClick={h.handleSubmit} disabled={h.submitLoading}>
                                {h.submitLoading
                                    ? <><span className="spinner" />Submitting…</>
                                    : <>Submit Application <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginLeft: 8 }}><path d="M5 12h14M12 5l7 7-7 7" /></svg></>
                                }
                            </button>
                        )}
                    </div>

                    {h.showModal && (
                        <CreateUsernameModal applicationId={h.applicationId} onClose={() => h.setShowModal(false)} />
                    )}
                    {h.showVerifiedModal && (
                        <div className="modal-overlay">
                            <div className="modal-box">
                                <h2>Verified customer</h2>
                                <p className="modal-subtitle">
                                    You are already verified via eKYC. Your details have been securely
                                    fetched and are ready to use.
                                </p>

                                <div className="modal-details">
                                    <div className="detail-row">
                                        <span>Name</span><span>{h.kycData?.full_name || "-"}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>KYC status</span><span>Verified</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Mobile</span><span>+91 {
                                            h.kycData?.mobile
                                                ? "XXXXXX" + h.kycData.mobile.slice(-4)
                                                : "-"
                                        }</span>
                                    </div>
                                </div>

                                <p className="proceed-label">How would you like to proceed?</p>

                                <button className="btn-primary" onClick={h.handleContinue}>
                                    Continue existing application
                                </button>
                                <button className="btn-secondary">
                                    Start new application
                                </button>

                                <p className="modal-footnote">
                                    Your verified details will be pre-filled automatically.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}