import "../assets/css/Footer.css";
import nicLogo from "../assets/nic_newlogo.png";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        {/* Left: Copyright */}
        <p className="footer__copy">
          Copyright © {new Date().getFullYear()} Government Of Assam
        </p>

        {/* Right: NIC credit + logo */}
        <div className="footer__nic">
          <span className="footer__nic-text">Designed &amp; Developed By © NIC</span>
          <img
            src={nicLogo}
            alt="NIC - National Informatics Centre"
            className="footer__nic-logo"
          />
        </div>
      </div>
    </footer>
  );
}