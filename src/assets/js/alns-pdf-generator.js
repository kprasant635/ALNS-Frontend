/**
 * ALNS Acknowledgement PDF Generator
 * Department of Land Records, Government of Assam
 * Uses html2canvas → jsPDF for perfect Assamese script rendering.
 */

// ─── CDN Loader ───────────────────────────────────────────────────────────────
function loadScript(src) {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) return resolve();
        const s = document.createElement("script");
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

async function ensureLibs() {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
}

function ensureAssameseFontInBrowser() {
    const id = "alns-assamese-font";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap";
    document.head.appendChild(link);
}

async function waitForFont() {
    try {
        await document.fonts.load('16px "Noto Sans Bengali"');
        await document.fonts.ready;
    } catch (e) { /* non-fatal */ }
}

// ─── Colors ───────────────────────────────────────────────────────────────────
const C = {
    deepGreen: "#01542E",
    midGreen: "#047841",
    lightGreen: "#D6EDDF",
    gold: "#C59C23",
    lightGold: "#FDF6D3",
    navy: "#0F2850",
    bodyGrey: "#374151",
    lightGrey: "#F3F4F6",
    borderGrey: "#D1D5DB",
    successGreen: "#15803D",
};

// ─── Build HTML ───────────────────────────────────────────────────────────────
function buildPrintNode({ applicationId, config, parcels, type }) {
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
    const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    const isRP = type === "recorded-pattadar";

    const statusLabel = isRP ? "Recorded Successfully" : "Payment Verified";
    const badgeLabel = isRP ? "Registration Successful" : "Payment Successful";

    const tableRowsHtml = parcels.map((parcel, i) => {
        const cells = config.getPdfRow(parcel, i);
        return `<tr class="${i % 2 === 1 ? "alt" : ""}">
      ${cells.map((cell, ci) => {
            let cls = "";
            if (ci === 0) cls = "tc bold mono";
            else if (ci === 4) cls = "tc bold accent";
            else if (ci === 5 || ci === 6) cls = "tc";
            return `<td class="${cls}">${cell ?? ""}</td>`;
        }).join("")}
    </tr>`;
    }).join("");

    return `
  <div id="alns-root">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap');

    #alns-root {
      width: 1122px; /* exactly A4 landscape at 96dpi */
      background: #fff;
      font-family: 'Noto Sans Bengali','Nirmala UI','Vrinda',Arial,sans-serif;
      color: ${C.navy};
    }
    #alns-root * { box-sizing: border-box; margin: 0; padding: 0; }

    /* ─── HEADER ─────────────────────────────────────────── */
    .hdr { background: ${C.deepGreen}; position: relative; overflow: hidden; }
    .hdr-gold { height: 6px; background: ${C.gold}; }
    .hdr-body {
      display: flex; align-items: center;
      padding: 20px 36px 20px 28px;
      gap: 22px;
      position: relative;
    }
    /* decorative triangle */
    .hdr-body::after {
      content: ''; position: absolute; right: 0; top: 0; bottom: 0;
      width: 0; height: 0; border-style: solid;
      border-width: 0 130px 140px 0;
      border-color: transparent ${C.midGreen} transparent transparent;
    }

    /* emblem */
    .emblem {
      width: 80px; height: 80px; border-radius: 50%;
      border: 3px solid ${C.gold};
      background: radial-gradient(circle at 35% 35%, ${C.midGreen}, ${C.deepGreen});
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .emblem-star { color: ${C.gold}; font-size: 11px; letter-spacing: 4px; margin-bottom: 3px; font-family: Arial; }
    .emblem-text { color: #fff; font-size: 7.5px; font-weight: 700; text-align: center; line-height: 1.5; font-family: Arial; }

    /* titles */
    .hdr-titles { flex: 1; }
    .hdr-dept    { color: ${C.gold}; font-size: 20px; font-weight: 700; font-family: Arial; margin-bottom: 4px; }
    .hdr-sub1    { color: #fff; font-size: 13px; font-family: Arial; margin-bottom: 2px; }
    .hdr-sub2    { color: #b2d8c4; font-size: 11px; font-family: Arial; }
    .hdr-divider { height: 1px; background: ${C.gold}; opacity: 0.45; margin: 9px 0; width: 88%; }
    .hdr-service { color: #fff; font-size: 16px; font-weight: 700; font-family: Arial; }
    .hdr-service-sub { color: ${C.lightGreen}; font-size: 11px; font-style: italic; margin-top: 4px; font-family: Arial; }

    /* badges */
    .hdr-badges { display: flex; flex-direction: column; gap: 10px; z-index: 1; flex-shrink: 0; }
    .badge-ack {
      background: ${C.gold}; color: ${C.navy};
      font-size: 11px; font-weight: 700; font-family: Arial;
      padding: 7px 20px; border-radius: 5px;
      text-align: center; letter-spacing: 0.5px;
      min-width: 160px;
    }
    .badge-status {
      background: ${C.successGreen}; color: #fff;
      font-size: 11px; font-weight: 700; font-family: Arial;
      padding: 7px 20px; border-radius: 5px;
      text-align: center;
    }

    /* ─── INFO STRIP ─────────────────────────────────────── */
    .info-strip {
      display: flex;
      background: ${C.lightGold};
      border-top: 2px solid ${C.gold};
      border-bottom: 2px solid ${C.gold};
    }
    .info-cell {
      flex: 1; padding: 11px 14px; text-align: center;
      border-right: 1px solid ${C.gold};
    }
    .info-cell:last-child { border-right: none; }
    .info-label {
      font-size: 9px; font-weight: 700; color: ${C.deepGreen};
      text-transform: uppercase; letter-spacing: 0.8px;
      margin-bottom: 5px; font-family: Arial;
    }
    .info-value { font-size: 13px; font-weight: 700; color: ${C.navy}; font-family: Arial; }
    .info-value.ok { color: ${C.successGreen}; }

    /* ─── SECTION HEADING ────────────────────────────────── */
    .sec-heading {
      display: flex; align-items: center; gap: 12px;
      padding: 18px 36px 10px;
    }
    .sec-bar   { width: 5px; height: 22px; background: ${C.deepGreen}; border-radius: 3px; flex-shrink: 0; }
    .sec-title { font-size: 15px; font-weight: 700; color: ${C.deepGreen}; font-family: Arial; }
    .sec-line  { flex: 1; height: 1px; background: ${C.borderGrey}; }

    /* ─── TABLE ──────────────────────────────────────────── */
    .tbl-wrap { padding: 0 36px 12px; }
    table.tbl { width: 100%; border-collapse: collapse; }

    table.tbl thead th {
      background: ${C.deepGreen};
      color: #fff; font-weight: 700; font-family: Arial;
      font-size: 11px; padding: 11px 10px;
      text-align: center;
      border: 1px solid rgba(255,255,255,0.15);
      border-top: 4px solid ${C.gold};
    }
    table.tbl tbody td {
      font-size: 11px; padding: 10px 10px;
      border: 1px solid ${C.borderGrey};
      color: ${C.navy}; background: #fff;
      vertical-align: middle;
      font-family: 'Noto Sans Bengali','Nirmala UI','Vrinda',Arial,sans-serif;
      line-height: 1.5;
    }
    table.tbl tbody tr.alt td { background: ${C.lightGreen}; }
    table.tbl td.tc    { text-align: center; }
    table.tbl td.bold  { font-weight: 700; }
    table.tbl td.mono  { font-family: Arial; width: 38px; }
    table.tbl td.accent { color: ${C.deepGreen}; }

    /* ─── SUMMARY ────────────────────────────────────────── */
    .summary {
      margin: 8px 36px 0;
      background: ${C.lightGrey};
      border: 1px solid ${C.borderGrey};
      border-radius: 4px;
      display: flex; justify-content: space-between; align-items: center;
      padding: 9px 18px;
    }
    .summary-count { font-size: 11px; font-weight: 700; color: ${C.deepGreen}; font-family: Arial; }
    .summary-note  { font-size: 9.5px; color: ${C.bodyGrey}; font-style: italic; font-family: Arial; }

    /* ─── DECLARATION ────────────────────────────────────── */
    .decl {
      margin: 12px 36px 0;
      background: ${C.lightGold};
      border: 1.5px solid ${C.gold};
      border-radius: 5px; padding: 12px 18px;
    }
    .decl-title { font-size: 10px; font-weight: 700; color: ${C.deepGreen}; margin-bottom: 6px; font-family: Arial; }
    .decl-text  { font-size: 10px; color: ${C.bodyGrey}; line-height: 1.65; font-family: Arial; }

    /* ─── SIGNATURES ─────────────────────────────────────── */
    .sigs {
      display: flex; justify-content: space-between;
      padding: 20px 80px 12px;
    }
    .sig { text-align: center; width: 160px; }
    .sig-seal {
      width: 64px; height: 64px; border-radius: 50%;
      border: 1.5px dashed ${C.borderGrey};
      margin: 0 auto 8px;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
    }
    .sig-seal-txt { font-size: 8px; color: ${C.borderGrey}; font-family: Arial; line-height: 1.5; }
    .sig-space { height: 48px; }
    .sig-line  { border-top: 1.5px solid ${C.navy}; margin-bottom: 7px; }
    .sig-label { font-size: 9px; color: ${C.bodyGrey}; font-family: Arial; }

    /* ─── FOOTER ─────────────────────────────────────────── */
    .footer {
      margin-top: 12px;
      background: ${C.deepGreen};
      border-top: 3px solid ${C.gold};
      display: flex; justify-content: space-between; align-items: center;
      padding: 9px 36px;
    }
    .footer-left  { font-size: 9px; color: #b2d8c4; font-family: Arial; }
    .footer-right { font-size: 9px; color: ${C.gold}; font-weight: 700; font-family: Arial; }
  </style>

  <!-- HEADER -->
  <div class="hdr">
    <div class="hdr-gold"></div>
    <div class="hdr-body">
      <div class="emblem">
        <div class="emblem-star">★ ★ ★</div>
        <div class="emblem-text">GOVT.<br>OF ASSAM<br>LAND RECORDS</div>
      </div>
      <div class="hdr-titles">
        <div class="hdr-dept">Government of Assam</div>
        <div class="hdr-sub1">Department of Revenue &amp; Disaster Management</div>
        <div class="hdr-sub2">Directorate of Land Records &amp; Surveys, Assam</div>
        <div class="hdr-divider"></div>
        <div class="hdr-service">ALNS — Aadhaar Linking Notification Service</div>
        <div class="hdr-service-sub">${config.subtitle} ${config.registeredAs}</div>
      </div>
      <div class="hdr-badges">
        <div class="badge-ack">ACKNOWLEDGEMENT</div>
        <div class="badge-status">✓ &nbsp;${statusLabel}</div>
      </div>
    </div>
    <div class="hdr-gold"></div>
  </div>

  <!-- INFO STRIP -->
  <div class="info-strip">
    <div class="info-cell">
      <div class="info-label">Application ID</div>
      <div class="info-value">${applicationId ? "#" + applicationId : "N/A"}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Service</div>
      <div class="info-value">ALNS — Aadhaar Linking Notification Service</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Date &amp; Time</div>
      <div class="info-value">${dateStr} &nbsp; ${timeStr}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Status</div>
      <div class="info-value ok">${badgeLabel}</div>
    </div>
  </div>

  <!-- SECTION HEADING -->
  <div class="sec-heading">
    <div class="sec-bar"></div>
    <div class="sec-title">Land Parcel Details</div>
    <div class="sec-line"></div>
  </div>

  <!-- TABLE -->
  <div class="tbl-wrap">
    <table class="tbl">
      <thead>
        <tr>${config.columns.map(col => `<th>${col}</th>`).join("")}</tr>
      </thead>
      <tbody>${tableRowsHtml}</tbody>
    </table>
  </div>

  <!-- SUMMARY -->
  <div class="summary">
    <div class="summary-count">Total Land Parcels Registered: ${parcels.length}</div>
    <div class="summary-note">This document is system-generated and does not require a physical signature.</div>
  </div>

  <!-- DECLARATION -->
  <div class="decl">
    <div class="decl-title">DECLARATION:</div>
    <div class="decl-text">
      This is to certify that the above-mentioned applicant has been successfully
      ${isRP ? "recorded as a Pattadar" : "registered and payment has been completed"}
      under the ALNS — Aadhaar Linking Notification Service.
      The land parcels listed herein are duly recorded in the
      Directorate of Land Records &amp; Surveys, Government of Assam.
    </div>
  </div>

  <!-- SIGNATURES -->
  <div class="sigs">
    <div class="sig">
      <div class="sig-space"></div>
      <div class="sig-line"></div>
      <div class="sig-label">Applicant's Signature</div>
    </div>
    <div class="sig">
      <div class="sig-seal"><div class="sig-seal-txt">OFFICIAL<br>SEAL</div></div>
      <div class="sig-line"></div>
      <div class="sig-label">Authorised Officer</div>
    </div>
    <div class="sig">
      <div class="sig-seal"><div class="sig-seal-txt">OFFICIAL<br>SEAL</div></div>
      <div class="sig-line"></div>
      <div class="sig-label">Registering Authority</div>
    </div>
  </div>

  <!-- FOOTER -->
  <div class="footer">
    <div class="footer-left">Department of Revenue &amp; Disaster Management &nbsp;|&nbsp; Directorate of Land Records &amp; Surveys, Assam</div>
    <div class="footer-right">${applicationId ? "Ref: #" + applicationId + "  |  " : ""}Page 1</div>
  </div>

  </div>`;
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export async function generateAlnsPdf({ applicationId, config, parcels, type }) {
    await ensureLibs();
    ensureAssameseFontInBrowser();
    await waitForFont();

    // Build off-screen node
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;top:-99999px;left:-99999px;width:1122px;background:#fff;z-index:-1;";
    wrap.innerHTML = buildPrintNode({ applicationId, config, parcels, type });
    document.body.appendChild(wrap);

    // Let browser paint & load fonts
    await new Promise(r => setTimeout(r, 700));

    try {
        const canvas = await window.html2canvas(wrap.querySelector("#alns-root"), {
            scale: 2,               // high-res capture
            useCORS: true,
            allowTaint: false,
            backgroundColor: "#ffffff",
            logging: false,
            width: 1122,
        });

        const { jsPDF } = window.jspdf;
        // A4 landscape: 297 × 210 mm
        const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
        const pw = pdf.internal.pageSize.getWidth();   // 297
        const ph = pdf.internal.pageSize.getHeight();  // 210

        // Scale canvas to fit full A4 width; if it overflows height, it still fits on one page
        const ratio = pw / canvas.width;
        const imgH = canvas.height * ratio;
        const finalH = Math.min(imgH, ph);

        pdf.addImage(canvas.toDataURL("image/jpeg", 0.97), "JPEG", 0, 0, pw, finalH);

        const filename = applicationId
            ? `ALNS_Acknowledgement_${applicationId}.pdf`
            : "ALNS_Acknowledgement.pdf";
        pdf.save(filename);

    } finally {
        document.body.removeChild(wrap);
    }
}