import { Navigate } from "react-router-dom";

// children = whatever page is written inside <ProtectedRoute> ... </ProtectedRoute>
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" />; // not logged in -> go to login
  }
  return children;
};

export default ProtectedRoute;
