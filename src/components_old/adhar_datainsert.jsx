import React, { useState } from "react";
import API from "../services/alnsApi";

const EkycForm = () => {
  const [formData, setFormData] = useState({
    ekyc_type: "",
    ekyc_token: "",
    full_name: "",
    dob: "",
    gender: "",
    mobile: "",
    address_from_ekyc: "",
    verified_by: "",
    aadhaar_last4: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const payload = {
        ekyc_type: formData.ekyc_type,
        ekyc_token: formData.ekyc_token,
        full_name: formData.full_name,
        dob: formData.dob,
        gender: formData.gender,
        mobile: formData.mobile,
        address_from_ekyc: formData.address_from_ekyc,
        user_json: {
          verified_by: formData.verified_by,
          aadhaar_last4: formData.aadhaar_last4,
        },
      };

      const response = await API.post("/alns/ekyc", payload);

      setMessage("Saved Successfully ✅");
      console.log(response.data);
    } catch (error) {
      console.error(error.response?.data);
      setMessage("Error occurred ❌");
    }

    setLoading(false);
  };

  return (
    <div style={{ maxWidth: "500px", margin: "auto" }}>
      <h2>ALNS eKYC Form</h2>

      <form onSubmit={handleSubmit}>
        <input name="ekyc_type" placeholder="eKYC Type" onChange={handleChange} required />
        <br /><br />

        <input name="ekyc_token" placeholder="Token" onChange={handleChange} required />
        <br /><br />

        <input name="full_name" placeholder="Full Name" onChange={handleChange} required />
        <br /><br />

        <input type="date" name="dob" onChange={handleChange} />
        <br /><br />

        <select name="gender" onChange={handleChange}>
          <option value="">Select Gender</option>
          <option value="M">Male</option>
          <option value="F">Female</option>
          <option value="O">Other</option>
        </select>
        <br /><br />

        <input name="mobile" placeholder="Mobile" onChange={handleChange} />
        <br /><br />

        <input name="address_from_ekyc" placeholder="Address" onChange={handleChange} />
        <br /><br />

        <input name="verified_by" placeholder="Verified By" onChange={handleChange} />
        <br /><br />

        <input name="aadhaar_last4" placeholder="Aadhaar Last 4 Digits" onChange={handleChange} />
        <br /><br />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Submit"}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
};

export default EkycForm;