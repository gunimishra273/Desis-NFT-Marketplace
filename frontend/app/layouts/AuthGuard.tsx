import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { getMe } from "../api/auth";
import Loading from "../components/Loading";

export default function AuthGuard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await getMe();
        setUser(response.data);
        setLoading(false);
      } catch (error) {
        // Not authorized? Send to /auth
        navigate("/auth", { replace: true });
      }
    };

    fetchSession();
  }, [navigate]);

  if (loading) {
    return <Loading message="Syncing your assets..." />;
  }

  // Pass the user data down to Dashboard, Marketplace, etc.
  return <Outlet context={{ user }} />;
}