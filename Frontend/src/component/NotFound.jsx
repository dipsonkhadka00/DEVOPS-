import { Link } from "react-router-dom";

// shown when the URL does not match any route
const NotFound = () => {
  return (
    <div className="card auth-card center">
      <h1>404</h1>
      <h3>Page not found</h3>
      <p className="muted">The page you are looking for does not exist.</p>
      <Link to="/" className="button-link">
        Back to Home
      </Link>
    </div>
  );
};

export default NotFound;
