import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { getMe } from "../api/auth";
import Loading from "../components/Loading";

export default function AuthGuard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await getMe();
        setUser(response.data);
      } catch (error) {
        navigate("/auth", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [navigate]);

  if (loading) {
    return <Loading message="Syncing your assets..." />;
  }

  return <Outlet context={{ user }} />;
}