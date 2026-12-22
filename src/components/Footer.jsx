import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div>
        <div className="footer-logo">dinrs</div>
        <p className="footer-tagline">Meet students who eat where you eat.</p>
      </div>
      <nav className="footer-links">
        <Link to="/about">About</Link>
        <Link to="/safety">Safety</Link>
        <Link to="/contact">Contact</Link>
      </nav>
      <p className="footer-copy">© 2026 dinrs. All rights reserved.</p>
    </footer>
  );
}

export default Footer;