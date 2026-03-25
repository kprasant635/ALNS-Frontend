import React, { useState } from "react";
import { useSearchParams,useNavigate } from "react-router-dom";
import "../assets/css/PaymentApproval.css";

function PaymentApprovalPage() {
  const [searchParams] = useSearchParams();
  const applicationId = searchParams.get("application_id");

  const [status, setStatus] = useState("Pending");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const navigate = useNavigate();

  const handleApprove = () => {
    // console.log(135);
    // return;
    navigate(`/alns/payment-success?application_id=${applicationId}`);
    // setStatus("Approved");
  };

  const handleReject = () => {
    setStatus("Rejected");
    setShowRejectModal(false);
  };

  return (
    <div className="payment-container">
      <h2>Payment Approval (Testing UI)</h2>

      <div className="payment-card">
        <p><strong>Application ID:</strong> {applicationId}</p>
        <p><strong>Amount:</strong> ₹3000</p>
        <p>
          <strong>Status:</strong>{" "}
          <span className={`badge ${status.toLowerCase()}`}>
            {status}
          </span>
        </p>

        {status === "Pending" && (
          <div className="action-buttons">
            <button className="approve-btn" onClick={handleApprove}>
              Accept
            </button>
            <button
              className="reject-btn"
              onClick={() => setShowRejectModal(true)}
            >
              Reject
            </button>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Reject Payment</h3>

            <textarea
              placeholder="Enter rejection reason..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />

            <div className="modal-actions">
              <button
                className="cancel-btn"
                onClick={() => setShowRejectModal(false)}
              >
                Cancel
              </button>
              <button
                className="reject-confirm-btn"
                onClick={handleReject}
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PaymentApprovalPage;