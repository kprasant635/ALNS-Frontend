import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import React, { useEffect } from "react";
import TopBar from "./pages/TopBar";
import Footer from "./pages/Footer";
import AadharLinkingPage from "./pages/AadharLinkingPage";
import InterestedPartyPage from "./pages/InterestedPartyPage";
import PaymentApprovalPage from "./pages/PaymentApprovalPage";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";
import RecordedPattadarPage from "./pages/RecordedPattadarPage";
import PaymentPendingPage from "./pages/PaymentPendingPage";
import PaymentFailedPage from "./pages/PaymentFailedPage";
import LoginPage from "./pages/LoginPage";

// 👇 Import future pages here as you create them
// import PaymentPage from "./pages/PaymentPage";
// import ConfirmationPage from "./pages/ConfirmationPage";

import "./App.css";

// ✅ All your app routes defined in one place
// To add a new page:
// 1. Create your component in src/pages/
// 2. Import it above
// 3. Add a new <Route> below following the same pattern

const ROUTES = [
  { path: "/alns-services", element: <AadharLinkingPage /> },
  { path: "/alns-interested-party", element: <InterestedPartyPage /> },

  { path: "/alns/payment-approval", element: <PaymentApprovalPage /> },
  { path: "/alns/payment-success/interested-party", element: <PaymentSuccessPage type="interested-party" /> },

  { path: "/alns-recorded-pattadar", element: <RecordedPattadarPage /> },
  { path: "/alns/recorded-pattadar-success", element: <PaymentSuccessPage type="recorded-pattadar" /> },

  { path: "/alns/payment-pending", element: <PaymentPendingPage /> },
  { path: "/alns/payment-failed", element: <PaymentFailedPage /> },

  { path: "/alns/login", element: <LoginPage /> },


  // 👇 Add future routes here:
  // { path: "/alns-payment",     element: <PaymentPage /> },
  // { path: "/alns-confirmation", element: <ConfirmationPage /> },
];

export default function App() {
  // const generateToken = async () => {
  //   const res = await API.get("alns/generate-token");

  //   localStorage.setItem("access_token", res.data.access_token);
  //   localStorage.setItem("refresh_token", res.data.refresh_token);

  //   console.log("Tokens saved");
  // };

  // useEffect(() => {
  //   // Only generate if not exists
  //   if (!localStorage.getItem("access_token")) {
  //     generateToken();
  //   }
  // }, []);
  return (
    <BrowserRouter>
      <div className="app">
        <TopBar />

        <Routes>
          {/* Redirect root "/" to first page */}
          <Route path="/" element={<Navigate to="/alns-services" replace />} />

          {/* Render all routes dynamically */}
          {ROUTES.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}

          {/* 404 fallback - redirects unknown URLs back to home */}
          <Route path="*" element={<Navigate to="/alns-services" replace />} />
        </Routes>

        <Footer />
      </div>
    </BrowserRouter>
  );
}