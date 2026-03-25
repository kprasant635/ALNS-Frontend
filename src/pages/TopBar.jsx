import "../assets/css/TopBar.css";
import ilrmsLogo from "../assets/ILRMS-logo.JPG";


function IndiaFlag() {
  return (
    <svg
      width="28"
      height="20"
      viewBox="0 0 28 20"
      xmlns="http://www.w3.org/2000/svg"
      className="topbar__india-flag"
    >
      {/* Top stripe — Saffron */}
      <rect x="0" y="0" width="28" height="6.67" fill="#FF9933" />
      {/* Middle stripe — White */}
      <rect x="0" y="6.67" width="28" height="6.67" fill="#FFFFFF" />
      {/* Bottom stripe — Green */}
      <rect x="0" y="13.33" width="28" height="6.67" fill="#138808" />
      {/* Ashoka Chakra — Navy blue circle */}
      <circle cx="14" cy="10" r="2.8" fill="none" stroke="#000080" strokeWidth="0.6" />
      <circle cx="14" cy="10" r="0.5" fill="#000080" />
      {/* 24 spokes */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 15 * Math.PI) / 180;
        const x1 = 14 + 0.5 * Math.cos(angle);
        const y1 = 10 + 0.5 * Math.sin(angle);
        const x2 = 14 + 2.7 * Math.cos(angle);
        const y2 = 10 + 2.7 * Math.sin(angle);
        return (
          <line
            key={i}
            x1={x1} y1={y1}
            x2={x2} y2={y2}
            stroke="#000080"
            strokeWidth="0.4"
          />
        );
      })}
      {/* Border */}
      <rect x="0" y="0" width="28" height="20" fill="none" stroke="#ccc" strokeWidth="0.5" />
    </svg>
  );
}

export default function TopBar() {
  return (
    <header className="topbar">

      {/* ── Row 1: Government branding strip ── */}
      <div className="topbar__gov-strip">
        <IndiaFlag />
        <span className="topbar__gov-text">Govt Of Assam</span>
        <span className="topbar__divider">|</span>
        <span className="topbar__gov-text">Department Of Revenue And Disaster Management</span>
      </div>

      {/* ── Row 2: Logo row ── */}
      <div className="topbar__logo-row">
        <img
          src={ilrmsLogo}
          alt="ILRMS - Integrated Land Records Management System"
          className="topbar__logo-img"
        />
      </div>

      {/* ── Row 3: Citizen Login bar ── */}
      <div className="topbar__citizen-bar">
        <span className="topbar__citizen-label">Aadhaar Linking</span>
        {/* <div className="topbar__user-profile">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <circle cx="13" cy="13" r="12" stroke="#333" strokeWidth="1.4" fill="#dde0f0"/>
            <circle cx="13" cy="9.5" r="3.5" fill="#333"/>
            <path
              d="M5.5 20.5c0-4.142 3.358-7.5 7.5-7.5s7.5 3.358 7.5 7.5"
              stroke="#333"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <span className="topbar__user-label">User Profile</span>
        </div> */}
      </div>

    </header>
  );
}