import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AdminContext } from "../../context/AdminContext";
import { TrainerContext } from "../../context/TrainerContext";

const ProtectedRoute = ({ allowedRoles = [], children }) => {
  const { aToken } = useContext(AdminContext);
  const { dToken } = useContext(TrainerContext);

  const currentRole = aToken ? "admin" : dToken ? "trainer" : null;

  if (!currentRole) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(currentRole)) {
    return (
      <Navigate
        to={currentRole === "admin" ? "/admin-dashboard" : "/trainer-dashboard"}
        replace
      />
    );
  }

  return children;
};

export default ProtectedRoute;
