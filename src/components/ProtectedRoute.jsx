import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { isLoggedIn, isRestoring, leavingOnPurpose } = useContext(AuthContext);

  if (isRestoring) return <main className="page"><p className="loading">Loading…</p></main>;
  if (!isLoggedIn) return <Navigate to={leavingOnPurpose.current ? "/" : "/login"} replace />;
  return children;
}

export default ProtectedRoute;