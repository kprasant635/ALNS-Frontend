import { useState } from "react";
import "../assets/css/AadharLinkingPage.css";

const OPTIONS = [
  {
    id: "interested",
    label: "Interested Party",
    desc: "Pattadars who are not yet registered in the RoR",
    icon: (
      <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
        <rect x="4" y="8" width="28" height="22" rx="3" stroke="#2E3A8C" strokeWidth="1.8" fill="#EEF0FA" />
        <line x1="9" y1="15" x2="27" y2="15" stroke="#2E3A8C" strokeWidth="1.5" />
        <line x1="9" y1="20" x2="20" y2="20" stroke="#2E3A8C" strokeWidth="1.5" />
        <circle cx="28" cy="25" r="6" fill="#4CAF50" stroke="white" strokeWidth="1.5" />
        <path d="M25.5 25l1.5 1.5 2.5-2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "pattadar",
    label: "Recorded Pattadar",
    desc: "Parties related to the land parcels recorded in the RoR",
    icon: (
      <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
        <rect x="4" y="5" width="22" height="28" rx="2" stroke="#2E3A8C" strokeWidth="1.8" fill="#EEF0FA" />
        <line x1="9" y1="13" x2="21" y2="13" stroke="#2E3A8C" strokeWidth="1.5" />
        <line x1="9" y1="18" x2="18" y2="18" stroke="#2E3A8C" strokeWidth="1.5" />
        <line x1="9" y1="23" x2="15" y2="23" stroke="#2E3A8C" strokeWidth="1.5" />
        <circle cx="30" cy="28" r="6" fill="#FF9800" stroke="white" strokeWidth="1.5" />
        <path d="M30 25v3l2 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function AadharLinkingPage() {
  const [selected, setSelected] = useState(null);

  return (
    <main className="alp">
      <div className="alp__container">
        <h1 className="alp__heading">Welcome To Aadhar Linking Service</h1>

        {/* Option selection box */}
        <div className="alp__option-box">
          {/* Header */}
          <div className="alp__option-header">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="alp__header-icon">
              <path d="M2 5h14M2 9h10M2 13h6" stroke="#4C6EF5" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="15" cy="13" r="2" stroke="#4C6EF5" strokeWidth="1.5" />
            </svg>
            <span className="alp__option-header-text">
              Kindly Select One Of The Options Below
            </span>
          </div>

          {/* Cards */}
          <div className="alp__cards">
            {OPTIONS.map((opt) => (
              <button
                key={opt.id}
                className={`alp__card ${selected === opt.id ? "alp__card--active" : ""}`}
                onClick={() => setSelected(opt.id)}
                aria-pressed={selected === opt.id}
              >
                {/* Radio dot */}
                <div className="alp__radio">
                  <div className={`alp__radio-inner ${selected === opt.id ? "alp__radio-inner--active" : ""}`} />
                </div>

                {/* Icon */}
                <div className="alp__card-icon">{opt.icon}</div>

                {/* Text */}
                <div className="alp__card-text">
                  <span className="alp__card-label">{opt.label}</span>
                  <span className="alp__card-desc">{opt.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Proceed button — visible only when option selected */}
        {selected && (
          <div className="alp__proceed-row">
            <button className="alp__proceed-btn">Proceed →</button>
          </div>
        )}
      </div>

      {/* Chat bubble */}
      <button className="alp__chat-bubble" aria-label="Open chat">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path
            d="M11 2C6.03 2 2 5.58 2 10c0 2.13.9 4.07 2.37 5.52L3 20l4.8-1.56C8.97 18.79 9.97 19 11 19c4.97 0 9-3.58 9-8s-4.03-9-9-9z"
            fill="white"
          />
        </svg>
      </button>
    </main>
  );
}
