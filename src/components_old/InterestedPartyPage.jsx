import { useState } from "react";
import API from "../services/alnsApi";
import CreateUsernameModal from "./CreateUsernameModal";
import "../assets/css/InterestedPartyPage.css";

export const DISTRICTS = [
    { value: "01", label: "Kamrup (M)" },
    { value: "02", label: "Kamrup (R)" },
    { value: "03", label: "Jorhat" },
    { value: "04", label: "Dibrugarh" },
    { value: "05", label: "Nagaon" },
    { value: "06", label: "Barpeta" },
];

export const CIRCLES = [
    { value: "01", label: "Uttar Guwahati" },
    { value: "02", label: "Beltola" },
    { value: "03", label: "Azara" },
    { value: "04", label: "Jalukbari" },
    { value: "05", label: "Guwahati East" },
];

export const VILLAGES = [
    { value: "001", label: "Banmaza" },
    { value: "002", label: "Beltola Tiniali" },
    { value: "003", label: "Hatigaon" },
    { value: "004", label: "Khanapara" },
    { value: "005", label: "Noonmati" },
];

export const PATTA_TYPES = [
    { value: "01", label: "Periodic Patta" },
    { value: "02", label: "Mouza Darbar" },
    { value: "03", label: "Revenue Free" },
    { value: "04", label: "Khiraj Maani" },
];

export const RELATIONS = [
    { value: "01", label: "Self" },
    { value: "02", label: "Son/Daughter of" },
    { value: "03", label: "Spouse of" },
    { value: "04", label: "Legal heirs, whether declared or under consideration" },
];

const emptyDraft = () => ({ district: "", circle: "", village: "", pattaType: "", pattaNo: "", dagNo: "", relation: "", remark: "" });

export default function InterestedParty() {
    const [showModal, setShowModal] = useState(false);
    const [ApplicationId, setApplicationId] = useState("");

    const [addr1, setAddr1] = useState("");
    const [addr2, setAddr2] = useState("");
    const [addr3, setAddr3] = useState("");
    const [phone, setPhone] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
    const [resendTimer, setResendTimer] = useState(0);
    const [verifyError, setVerifyError] = useState(false);

    const [savedParcels, setSavedParcels] = useState([]);
    const [draft, setDraft] = useState(emptyDraft());
    const [draftError, setDraftError] = useState(false);
    const [showForm, setShowForm] = useState(true);

    // Submit state
    const [submitLoading, setSubmitLoading] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [formValidationError, setFormValidationError] = useState("");

    const [showUsernameModal, setShowUsernameModal] = useState(false);

    // OTP
    const startTimer = () => {
        setResendTimer(30);
        const t = setInterval(() => setResendTimer(p => { if (p <= 1) { clearInterval(t); return 0; } return p - 1; }), 1000);
    };
    const handleGetOtp = () => {
        if (phone.length >= 10) { setOtpSent(true); setOtpVerified(false); setVerifyError(false); setOtpDigits(["", "", "", "", "", ""]); startTimer(); }
    };
    const handleResend = () => { if (resendTimer > 0) return; setOtpDigits(["", "", "", "", "", ""]); setVerifyError(false); startTimer(); };
    const handleVerify = () => { if (otpDigits.join("").length === 6) { setOtpVerified(true); setVerifyError(false); } else setVerifyError(true); };
    const handleOtpKey = (i, val) => {
        if (!/^\d?$/.test(val)) return;
        const n = [...otpDigits]; n[i] = val; setOtpDigits(n);
        if (val && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
    };

    // Parcels
    const upDraft = (f, v) => { setDraft(d => ({ ...d, [f]: v })); setDraftError(false); };
    const handleSave = () => {



        const requiredFields = [
            draft.dist_code,
            draft.cir_code,
            draft.vill_townprt_code,
            draft.patta_type,
            draft.pattaNo,
            draft.dagNo,
            draft.relation_code,
            draft.remark,
        ];

        if (requiredFields.some(field => !field)) {
            setDraftError(true);
            return;
        }
        setSavedParcels(p => [...p, { ...draft, id: Date.now() }]);
        setDraft(emptyDraft()); setDraftError(false); setShowForm(false);
    };
    const removeParcel = id => { const n = savedParcels.filter(x => x.id !== id); setSavedParcels(n); if (n.length === 0) setShowForm(true); };
    const handleAddMore = () => { setDraft(emptyDraft()); setDraftError(false); setShowForm(true); };

    //Helper Function to get name
    const getLabel = (array, value) => {
        const found = array.find(item => item.value === value);
        return found ? found.label : value;
    };

    // Submit
    const handleSubmit = async () => {
        setFormValidationError("");
        setSubmitError("");

        // 🔹 Validation
        if (!addr1) {
            setFormValidationError("Address Line 1 is required.");
            return;
        }

        if (!phone || phone.length < 10) {
            setFormValidationError("A valid 10-digit phone number is required.");
            return;
        }

        if (!otpVerified) {
            setFormValidationError("Please verify your phone number via OTP before submitting.");
            return;
        }

        if (savedParcels.length === 0) {
            setFormValidationError("Please add at least one land parcel before submitting.");
            return;
        }

        if (showForm) {
            setFormValidationError("You have an unsaved land parcel. Please save it or cancel before submitting.");
            return;
        }

        // 🔥 IMPORTANT: Flatten payload to match Laravel backend
        const payload = {
            ip_name: "Neehal Bhuyan", // or dynamic value
            mobile: phone,

            address_from_ekyc:
                "House No. 45, Beltola Tiniali, Guwahati, Assam – 781028",

            address_line_1: addr1,
            address_line_2: addr2,
            address_line_3: addr3,

            land_parcels: savedParcels.map(({ id, ...rest }) => ({
                dist_code: Number(rest.dist_code),
                subdiv_code: rest.subdiv_code ? Number(rest.subdiv_code) : null,
                cir_code: Number(rest.cir_code),
                patta_type: getLabel(PATTA_TYPES, rest.patta_type),
                patta_type_code: Number(rest.patta_type),

                vill_townprt_code: Number(rest.vill_townprt_code),
                village_name: getLabel(VILLAGES, rest.vill_townprt_code),

                patta_no: Number(rest.pattaNo),   // string max 20
                dag_no: Number(rest.dagNo),       // string max 20

                relation_code: Number(rest.relation_code),
                relation_name: getLabel(RELATIONS, rest.relation_code),
                remark: rest.remark,
            })),
        };

        setSubmitLoading(true);

        try {
            console.log(payload);
            // return;

            // 🔥 Use relative path if baseURL is set in axios
            const res = await API.post("/alns/interested-party", payload);

            console.log("Success:", res.data?.data?.id);
            setApplicationId(res.data?.data?.id);

            // setSubmitSuccess(true);
            setShowModal(true);

        } catch (err) {
            console.error(err.response?.data);

            setSubmitError(
                err.response?.data?.message || "Something went wrong"
            );
        } finally {
            setSubmitLoading(false);
        }
    };

    const fe = (f) => draftError && !draft[f] ? " field-error" : "";

    return (
        <>

            <div className="ip-root">
                <div className="ip-card">
                    <div className="ip-header">
                        <div className="ip-title">Interested Party</div>
                        <div className="ip-subtitle">Land registration form — Assam Revenue Dept.</div>
                    </div>

                    <div className="ip-body">
                        {/* Applicant */}
                        <div className="ip-section">
                            <div className="ip-section-header">
                                <div className="ip-section-label">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>
                                    Applicant Details
                                </div>
                                <div className="ip-section-divider" />
                            </div>
                            <div className="applicant-card">
                                <div className="applicant-field"><label>Name in Aadhaar</label><span>Neehal Bhuyan</span></div>
                                <div className="applicant-field"><label>Phone No.</label><span>414 141 414</span></div>
                                <div className="applicant-field"><label>Address</label><span>House No. 45, Beltola Tiniali, Guwahati, Assam – 781028</span></div>
                            </div>
                        </div>

                        {/* Contact Address */}
                        <div className="ip-section">
                            <div className="ip-section-header">
                                <div className="ip-section-label">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                    Contact Address
                                </div>
                                <div className="ip-section-divider" />
                            </div>
                            <div className="ip-input-row cols-1">
                                <div className="ip-field"><label>Address Line 1</label><input className="ip-input" placeholder="Street, locality" value={addr1} onChange={e => setAddr1(e.target.value)} /></div>
                            </div>
                            <div className="ip-input-row cols-2">
                                <div className="ip-field"><label>Address Line 2</label><input className="ip-input" placeholder="Area, landmark" value={addr2} onChange={e => setAddr2(e.target.value)} /></div>
                                <div className="ip-field"><label>Address Line 3</label><input className="ip-input" placeholder="City, state, PIN" value={addr3} onChange={e => setAddr3(e.target.value)} /></div>
                            </div>
                            <div className="phone-row">
                                <div className="ip-field"><label>Phone Number</label><input className="ip-input" placeholder="10-digit mobile number" maxLength={10} value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ""))} /></div>
                                <button className="otp-btn" onClick={handleGetOtp}>Get OTP</button>
                            </div>
                            {otpSent && !otpVerified && (
                                <div className="otp-panel">
                                    <div className="otp-panel-left">
                                        <div className="ip-field" style={{ marginBottom: 10 }}>
                                            <label>Enter OTP</label>
                                            <div className="otp-input-row">
                                                {otpDigits.map((d, i) => (
                                                    <input key={i} id={`otp-${i}`} className={`otp-digit${verifyError ? " otp-err" : ""}`} maxLength={1} value={d}
                                                        onChange={e => handleOtpKey(i, e.target.value)}
                                                        onKeyDown={e => { if (e.key === "Backspace" && !d && i > 0) document.getElementById(`otp-${i - 1}`)?.focus(); }} />
                                                ))}
                                            </div>
                                            {verifyError && <div className="otp-error-msg">Please enter all 6 digits</div>}
                                        </div>
                                        <button className="verify-btn" onClick={handleVerify}>Verify OTP</button>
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
                            )}
                            {otpVerified && (
                                <div className="otp-verified-banner">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                    Phone number verified successfully
                                </div>
                            )}
                        </div>

                        {/* Land Parcels */}
                        <div className="ip-section">
                            <div className="ip-section-header">
                                <div className="ip-section-label">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <rect x="3" y="3" width="18" height="18" rx="2" />
                                        <path d="M3 9h18M9 21V9" />
                                    </svg>

                                    Land Parcels
                                    <span className="highlight-text">
                                        (Multiple Land Parcel Can Be Added)
                                    </span>
                                </div>
                                <div className="ip-section-divider" />
                            </div>

                            {/* Saved table */}
                            {savedParcels.length > 0 && (
                                <div className="parcel-list-box">
                                    <div className="parcel-list-top">
                                        <div className="parcel-list-title">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2d5a42" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg>
                                            Land Parcel Added
                                            <span className="count-badge">{savedParcels.length}</span>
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
                                                <th>District</th>
                                                <th>Circle</th>
                                                <th>Village</th>
                                                <th>Patta Number</th>
                                                <th>Patta Type</th>
                                                <th>Dag No.</th>
                                                <th>Relations</th>
                                                <th>Remark</th>
                                                <th></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {savedParcels.map(p => (
                                                <tr key={p.id}>
                                                    <td><span className="d-badge">{getLabel(DISTRICTS, p.dist_code)}</span></td>
                                                    <td>{getLabel(CIRCLES, p.cir_code)}</td>
                                                    <td>{getLabel(VILLAGES, p.vill_townprt_code)}</td>
                                                    <td style={{ fontWeight: 600 }}>{p.pattaNo}</td>
                                                    <td>{getLabel(PATTA_TYPES, p.patta_type)}</td>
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
                            )}

                            {/* Add form */}
                            {showForm && (
                                <div className="parcel-form">
                                    <div className="parcel-form-title">
                                        {savedParcels.length === 0 ? "Add Land Parcel" : "Add Another Land Parcel"}
                                    </div>
                                    {draftError && <div className="form-error-msg">⚠ Please fill in all fields before saving.</div>}

                                    <div className="ip-input-row cols-3">
                                        <div className="ip-field">
                                            <label>District</label>
                                            <select
                                                className={`ip-input${fe("dist_code")}`}
                                                value={draft.dist_code}
                                                onChange={e => upDraft("dist_code", e.target.value)}
                                            >
                                                <option value="">Select</option>
                                                {DISTRICTS.map(d => (
                                                    <option key={d.value} value={d.value}>
                                                        {d.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="ip-field">
                                            <label>Circle</label>
                                            <select
                                                className={`ip-input${fe("cir_code")}`}
                                                value={draft.cir_code}
                                                onChange={e => upDraft("cir_code", e.target.value)}
                                            >
                                                <option value="">Select</option>
                                                {CIRCLES.map(c => (
                                                    <option key={c.value} value={c.value}>
                                                        {c.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="ip-field">
                                            <label>Village</label>
                                            <select
                                                className={`ip-input${fe("vill_townprt_code")}`}
                                                value={draft.vill_townprt_code}
                                                onChange={e => upDraft("vill_townprt_code", e.target.value)}
                                            >
                                                <option value="">Select</option>
                                                {VILLAGES.map(v => (
                                                    <option key={v.value} value={v.value}>
                                                        {v.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="ip-input-row cols-3">
                                        <div className="ip-field">
                                            <label>Patta Type</label>
                                            <select
                                                className={`ip-input${fe("patta_type")}`}
                                                value={draft.patta_type}
                                                onChange={e => upDraft("patta_type", e.target.value)}
                                            >
                                                <option value="">Select</option>
                                                {PATTA_TYPES.map(t => (
                                                    <option key={t.value} value={t.value}>
                                                        {t.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="ip-field"><label>Patta No.</label>
                                            <input className={`ip-input${fe("pattaNo")}`} placeholder="e.g. 3001" value={draft.pattaNo} onChange={e => upDraft("pattaNo", e.target.value)} />
                                        </div>
                                        <div className="ip-field"><label>Dag No.</label>
                                            <input className={`ip-input${fe("dagNo")}`} placeholder="e.g. 12" value={draft.dagNo} onChange={e => upDraft("dagNo", e.target.value)} />
                                        </div>
                                    </div>

                                    <div className="ip-field">
                                        <label>Relation</label>
                                        <select
                                            className={`ip-input${fe("relation_code")}`}
                                            value={draft.relation_code}
                                            onChange={e => upDraft("relation_code", e.target.value)}
                                        >
                                            <option value="">Select relation</option>
                                            {RELATIONS.map(r => (
                                                <option key={r.value} value={r.value}>
                                                    {r.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="ip-input-row cols-1" style={{ marginBottom: 0 }}>
                                        <div className="ip-field">
                                            <label>Remark <span style={{ color: "#b5b0a8", fontWeight: 400 }}>(optional)</span></label>
                                            <textarea className="ip-input remark-area" placeholder="Add any notes or remarks for this parcel..." value={draft.remark} onChange={e => upDraft("remark", e.target.value)} rows={3} />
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
                            )}
                        </div>

                        {/* Submit */}
                        <div style={{ marginTop: 4 }}>
                            {formValidationError && (
                                <div className="submit-validation-err">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
                                    {formValidationError}
                                </div>
                            )}
                            {submitError && (
                                <div className="submit-api-err">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /><path d="M12 9v4M12 17h.01" /></svg>
                                    <div>
                                        <strong>Submission failed</strong>
                                        <span style={{ display: "block", fontSize: 12, marginTop: 2, fontWeight: 400 }}>{submitError}</span>
                                    </div>
                                    <button className="retry-btn" onClick={handleSubmit}>Retry</button>
                                </div>
                            )}
                            {submitSuccess ? (
                                <div className="submit-success-banner">
                                    <div className="submit-success-icon">
                                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 15, color: "#14532d" }}>Application Submitted Successfully!</div>
                                        <div style={{ fontSize: 13, color: "#16a34a", marginTop: 3 }}>Your interested party form has been saved to the database.</div>
                                    </div>
                                </div>
                            ) : (
                                <button className="submit-btn" onClick={handleSubmit} disabled={submitLoading}>
                                    {submitLoading ? (
                                        <>
                                            <span className="spinner" />
                                            Submitting…
                                        </>
                                    ) : (
                                        <>
                                            Submit Application
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginLeft: 8 }}><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                        {showModal && (
                            <CreateUsernameModal
                                applicationId={ApplicationId}
                                onClose={() => setShowModal(false)}
                            />
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}