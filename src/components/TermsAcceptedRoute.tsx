import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

interface TermsAcceptedRouteProps {
  children: React.ReactNode;
}

function TermsAcceptedRoute({ children }: TermsAcceptedRouteProps) {
  const user = useAuthStore((state) => state.user);

  if (!user?.terms_accepted_at) {
    return <Navigate to="/accept-terms" replace />;
  }

  return children;
}

export default TermsAcceptedRoute;