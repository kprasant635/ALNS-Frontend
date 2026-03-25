import { useState, useEffect } from "react";
import API from "../services/alnsApi";

export const RELATIONS = [
    { value: "01", label: "Self" },
    { value: "02", label: "Son/Daughter of" },
    { value: "03", label: "Spouse of" },
    { value: "04", label: "Legal heirs, whether declared or under consideration" },
];

const emptyDraft = () => ({
    dist_code: "", cir_code: "", vill_townprt_code: "",
    patta_type: "", patta_no: "", dagNo: "",
    relation_code: "", remark: "",
    subdiv_code: "", mouza_pargona_code: "", lot_no: "", uuid: ""
});

export function useInterestedParty() {
    // Address
    const [addr1, setAddr1] = useState("");
    const [addr2, setAddr2] = useState("");
    const [addr3, setAddr3] = useState("");

    // Loading (show spinner while dependent dropdowns fetch)
    const [loadingCount, setLoadingCount] = useState(0);
    const loading = loadingCount > 0;
    const startLoading = () => setLoadingCount(c => c + 1);
    const stopLoading = () => setLoadingCount(c => Math.max(0, c - 1));

    // OTP
    const [phone, setPhone] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
    const [resendTimer, setResendTimer] = useState(0);
    const [verifyError, setVerifyError] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);

    // Dropdown data
    const [districts, setDistricts] = useState([]);
    const [circles, setCircles] = useState([]);
    const [villages, setVillages] = useState([]);
    const [pattaTypes, setPattaTypes] = useState([]);
    const [pattaNos, setPattaNos] = useState([]);

    // Parcels
    const [savedParcels, setSavedParcels] = useState([]);
    const [draft, setDraft] = useState(emptyDraft());
    const [draftError, setDraftError] = useState(false);
    const [showForm, setShowForm] = useState(true);

    // Submit
    const [submitLoading, setSubmitLoading] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [formValidationError, setFormValidationError] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [applicationId, setApplicationId] = useState("");

    const params = new URLSearchParams(window.location.search);
    const ekycToken = params.get("token");
    const alreadyVerified = params.get("already_verified");
    const [alreadyKycDone, setAlreadyKycDone] = useState(false);
    const [kycData, setKycData] = useState(null);
    const [showBanner, setShowBanner] = useState(false);
    const [fadingOut, setFadingOut] = useState(false);
    const [showVerifiedModal, setShowVerifiedModal] = useState(false);



    // ── Redirect Ekyc token check ─────────────────────────────────────────────

    useEffect(() => {
        if (!ekycToken) {
            window.location.href = "/";
        }
    }, [ekycToken]);

    const handleContinue = () => {
        // alert('hello login');
        // Redirect to existing application page with kycToken in URL
        window.location.href = `/alns/login`;
    };


    // ── Addhar response ─────────────────────────────────────────────
    // useEffect(() => {
    //     if (!ekycToken) return;

    //     API.get(`/alns/findwithToken/${ekycToken}`)
    //         .then(res => {
    //             const kyc = res.data.data;
    //             // console.log("KYC DATA:", kyc);

    //             setKycData(kyc);

    //             // console.log("KYC DATA:", kyc);

    //             // ✅ Trigger banner after KYC data loads
    //             if (kyc) {
    //                 setShowBanner(true);
    //                 setFadingOut(false);

    //                 setTimeout(() => setFadingOut(true), 2600);
    //                 setTimeout(() => setShowBanner(false), 3000);
    //             }

    //         })
    //         .catch(err => console.error("KYC fetch error", err));

    // }, [ekycToken]);

    useEffect(() => {

        if (!ekycToken) return;

        API.get(`/alns/findwithToken/${ekycToken}`)

            .then(res => {

                const kyc = res.data.data;

                setKycData(kyc);

                // autofill mobile
                if (kyc?.mobile) {

                    setPhone(kyc.mobile);

                }

                // if already verified
                if (alreadyVerified === "1") {

                    setAlreadyKycDone(true);

                    // skip otp
                    setOtpVerified(true);

                    // open modal
                    setShowVerifiedModal(true);

                }

            })

            .catch(err => {

                console.error("KYC fetch error", err);

            });

    }, [ekycToken, alreadyVerified]);

    // ── Fetch districts on mount ──────────────────────────────
    useEffect(() => {
        startLoading();
        API.get("location/districts")
            .then(res => setDistricts(res.data.data.map(d => ({
                value: d.dist_code,
                label: `${d.loc_name} (${d.loc_name_eng})`
            }))))
            .catch(err => console.error("District fetch error", err))
            .finally(() => stopLoading());
    }, []);

    // ── Fetch circles + patta types when district changes ─────
    useEffect(() => {
        if (!draft.dist_code) return;
        startLoading();
        Promise.all([
            API.post("/circles", { dist_code: draft.dist_code }),
            API.post("/patta-types", { dist_code: draft.dist_code })
        ]).then(([circleRes, pattaRes]) => {
            setCircles(circleRes.data.map(c => ({
                value: c.cir_code,
                label: `${c.loc_name} (${c.locname_eng})`,
                subdiv_code: c.subdiv_code,
                mouza_pargona_code: c.mouza_pargona_code,
                dist_code: c.dist_code
            })));
            setVillages([]);
            setPattaTypes(pattaRes.data.data.map(p => ({
                value: p.type_code,
                label: `${p.patta_type} (${p.pattatype_eng})`
            })));
        }).catch(err => console.error("Circles/PattaTypes error", err))
            .finally(() => stopLoading());
    }, [draft.dist_code]);

    // ── Fetch villages when circle changes ────────────────────
    useEffect(() => {
        if (!draft.cir_code) return;
        startLoading();
        API.post("/villages", {
            dist_code: draft.dist_code,
            subdiv_code: draft.subdiv_code,
            cir_code: draft.cir_code,
            mouza_pargona_code: draft.mouza_pargona_code
        }).then(res => setVillages(res.data.map(v => ({
            value: v.vill_townprt_code,
            label: `${v.loc_name} (${v.locname_eng})`,
            lot_no: v.lot_no,
            subdiv_code: v.subdiv_code,
            mouza_pargona_code: v.mouza_pargona_code,
            uuid: v.uuid,
        })))).catch(err => console.error("Village error", err))
            .finally(() => stopLoading());
    }, [draft.cir_code]);

    // ── Fetch patta numbers when patta type changes ───────────
    useEffect(() => {
        if (!draft.patta_type) return;
        startLoading();
        API.post("/patta-nos", {
            dist_code: draft.dist_code,
            subdiv_code: draft.subdiv_code,
            cir_code: draft.cir_code,
            mouza_pargona_code: draft.mouza_pargona_code,
            vill_townprt_code: draft.vill_townprt_code,
            lot_no: draft.lot_no,
            patta_type_code: draft.patta_type
        }).then(res => setPattaNos(res.data.data.map(p => ({
            value: p.patta_no, label: p.patta_no
        })))).catch(err => console.error("Patta No error", err))
            .finally(() => stopLoading());
    }, [draft.patta_type]);

    // ── OTP ───────────────────────────────────────────────────
    const startTimer = () => {
        setResendTimer(30);
        const t = setInterval(() => setResendTimer(p => {
            if (p <= 1) { clearInterval(t); return 0; }
            return p - 1;
        }), 1000);
    };

    const handleGetOtp = async () => {

        if (phone.length !== 10) return;

        try {


            setOtpLoading(true);
            const randomScode = Math.floor(Math.random() * 100) + 1; // 1–100 random
            const res = await API.post("/otp/send-otp", {
                mobile_no: phone,
                ref_no: ekycToken,
                scode: randomScode
            });

            const data = res.data;

            // already verified
            if (data.status === 2) {

                alert(data.msg);

                setOtpVerified(true);
                setOtpSent(false);
                return;
            }

            // OTP sent
            if (data.status === true) {

                alert(data.msg);

                setOtpSent(true);
                setOtpVerified(false);
                setVerifyError(false);

                setOtpDigits(["", "", "", "", "", ""]);

                startTimer();

            }
            else {

                alert(data.msg || "Failed to send OTP");

            }

        } catch (err) {

            alert(err.response?.data?.msg || "Failed to send OTP");

        } finally {

            setOtpLoading(false);

        }

    };

    const handleResend = () => {
        if (resendTimer > 0) return;
        setOtpDigits(["", "", "", "", "", ""]); setVerifyError(false); startTimer();
    };

    const handleVerify = async () => {

        const otp = otpDigits.join("");

        if (otp.length !== 6) {
            setVerifyError(true);
            return;
        }

        try {

            setOtpLoading(true);

            await API.post("/otp/verify-otp", {
                mobile_no: phone,
                ref_no: ekycToken,
                otp_value: otp
            });

            setOtpVerified(true);
            setVerifyError(false);

        } catch (err) {

            setVerifyError(true);
            alert(err.response?.data?.msg || "OTP verification failed");

        } finally {

            setOtpLoading(false);

        }
    };


    const handleOtpKey = (i, val) => {
        if (!/^\d?$/.test(val)) return;
        const n = [...otpDigits]; n[i] = val; setOtpDigits(n);
        if (val && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
    };

    // ── Draft / Parcels ───────────────────────────────────────
    const upDraft = (f, v) => { setDraft(d => ({ ...d, [f]: v })); setDraftError(false); };

    const handleSave = () => {
        const required = [draft.dist_code, draft.cir_code, draft.vill_townprt_code,
        draft.patta_type, draft.patta_no, draft.dagNo, draft.relation_code];
        if (required.some(f => !f)) { setDraftError(true); return; }
        setSavedParcels(p => [...p, { ...draft, id: Date.now() }]);
        setDraft(emptyDraft()); setDraftError(false); setShowForm(false);
    };

    const removeParcel = id => {
        const n = savedParcels.filter(x => x.id !== id);
        setSavedParcels(n);
        if (n.length === 0) setShowForm(true);
    };

    const handleAddMore = () => { setDraft(emptyDraft()); setDraftError(false); setShowForm(true); };

    const getLabel = (list, value) => list.find(i => i.value === value)?.label ?? value;

    // ── Submit ────────────────────────────────────────────────
    const handleSubmit = async () => {
        setFormValidationError(""); setSubmitError("");
        if (!addr1) return setFormValidationError("Address Line 1 is required.");
        if (!addr2) return setFormValidationError("Address Line 2 is required.");
        if (!addr3) return setFormValidationError("Address Line 3 is required.");
        if (!phone || phone.length < 10) return setFormValidationError("A valid 10-digit phone number is required.");
        if (!otpVerified) return setFormValidationError("Please verify your phone number via OTP before submitting.");
        if (savedParcels.length === 0) return setFormValidationError("Please add at least one land parcel before submitting.");
        if (showForm) return setFormValidationError("You have an unsaved land parcel. Please save it or cancel before submitting.");

        const payload = {
            ip_name: kycData.full_name,
            mobile: phone,
            address_from_ekyc: kycData.address_from_ekyc,
            address_line_1: addr1, address_line_2: addr2, address_line_3: addr3,
            ekyc_token: kycData.ekyc_token,
            ekyc_type: kycData.ekyc_type,
            ekyc_id: kycData.id,
            land_parcels: savedParcels.map(({ id, ...r }) => ({
                dist_code: Number(r.dist_code),
                dist_name: getLabel(districts, r.dist_code),
                subdiv_code: r.subdiv_code || null,
                cir_code: r.cir_code,
                cir_name: getLabel(circles, r.cir_code),
                patta_type: getLabel(pattaTypes, r.patta_type),
                patta_type_code: Number(r.patta_type),
                vill_townprt_code: Number(r.vill_townprt_code),
                village_name: getLabel(villages, r.vill_townprt_code),
                lot_no: r.lot_no,
                mouza_pargona_code: r.mouza_pargona_code,
                village_uuid: r.uuid,
                patta_no: Number(r.patta_no),
                dag_no: Number(r.dagNo),         // 🆕
                relation_code: Number(r.relation_code),
                relation_name: getLabel(RELATIONS, r.relation_code),
                remark: r.remark,
            })),
        };

        setSubmitLoading(true);
        try {
            console.log(payload);
            // return;
            const res = await API.post("/alns/interested-party", payload);
            console.log("Submit response:", res.data);
            setApplicationId(res.data?.data?.application_no);
            setShowModal(true);
        } catch (err) {
            setSubmitError(err.response?.data?.message || "Something went wrong");
        } finally { setSubmitLoading(false); }
    };

    const fe = (f) => draftError && !draft[f] ? " field-error" : "";

    return {
        // address
        kycData, addr1, setAddr1, addr2, setAddr2, addr3, setAddr3,
        // otp
        phone, setPhone, otpSent, otpVerified, otpDigits,
        resendTimer, verifyError, otpLoading,
        handleGetOtp, handleResend, handleVerify, handleOtpKey,
        // dropdowns
        districts, circles, villages, pattaTypes, pattaNos,
        loading,
        // parcels
        savedParcels, draft, setDraft, draftError, showForm, setShowForm,
        upDraft, handleSave, removeParcel, handleAddMore, getLabel,
        // submit
        submitLoading, submitSuccess, submitError, formValidationError,
        showModal, setShowModal, applicationId, handleSubmit, showBanner, fadingOut,
        // helper
        fe, showVerifiedModal,
        setShowVerifiedModal,
        // verified modal actions
        handleContinue,
    };
}