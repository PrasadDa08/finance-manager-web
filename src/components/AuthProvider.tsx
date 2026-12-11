
import { useState, useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import { user as getUser } from "../api/auth";
import { LandingSkeleton } from "../pages/Landing";

interface AuthProviderProps {
  children: React.ReactNode;
}

function AuthProvider({ children }: AuthProviderProps) {
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await getUser();
        setUser(response.data.user);
      } catch (error) {
        logout();
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, [setUser, logout]);

  if (loading) {
    return <LandingSkeleton />;
  }

  return children;
}

export default AuthProvider;
