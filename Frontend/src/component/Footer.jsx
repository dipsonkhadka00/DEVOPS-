import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <div className="footer">
      <div className="footer-links">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/help">Help</Link>
        <Link to="/contact">Contact</Link>
      </div>
      <p className="muted">SplitMate © {new Date().getFullYear()}</p>
    </div>
  );
};

export default Footer;
