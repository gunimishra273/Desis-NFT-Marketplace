import { useEffect, useState } from "react";
import { Wallet, PieChart, Activity, Layers, LogOut, User } from "lucide-react";
import { useOutletContext, Link } from "react-router";
import { logoutUser } from "../api/auth";
import { getMyNfts } from "../api/nfts";
import { getMyOwnerships } from "../api/ownership";
import { toast, Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  const { user } = useOutletContext<{ user: any }>();
  const balance = user?.wallet?.balance || 0;

  const [myNfts, setMyNfts] = useState<any[]>([]);
  const [myShares, setMyShares] = useState<any[]>([]);

  useEffect(() => {
    const fetchMyNfts = async () => {
      try {
        const res = await getMyNfts();
        setMyNfts(res.data.nfts || []);

        const ownershipRes = await getMyOwnerships();
        setMyShares(ownershipRes.data || []);
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      }
    };

    fetchMyNfts();
  }, []);

  const stats = [
    { title: "Wallet Balance", value: `${Math.round(balance).toLocaleString()}`, icon: <Wallet size={20} className="text-blue-500" /> },
    { title: "Portfolio Value", value: "18,920", icon: <PieChart size={20} className="text-blue-400" />, trend: "+12%" },
    { title: "Active Assets", value: `${myShares.length}`, icon: <Activity size={20} className="text-purple-500" /> },
    { title: "NFT Investments", value: `${myShares.length}`, icon: <Layers size={20} className="text-orange-500" /> },
  ];

  const handleLogout = async () => {
    const toastId = toast.loading("Logging out...");
    try {
      await logoutUser();
      toast.success("See you soon!", { id: toastId });

      setTimeout(() => {
        window.location.href = "/auth";
      }, 1000);

    } catch (err) {
      toast.error("Logout failed. Please try again.", { id: toastId });
    }
  };

  return (
    <div className="p-8">
      {/* <Toaster position="top-center" reverseOrder={false} /> */}

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-text-dim">
            Welcome back, <span className="text-accent-blue font-medium">{user?.username}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-card-bg border border-border-gray px-4 py-2 rounded-lg text-sm font-medium">
            Wallet: {balance.toLocaleString()}
          </div>
          {/* PROFILE BUTTON */}
          <Link
            to="/profile"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-card-bg border border-border-gray hover:border-accent-blue transition"
            title="Profile"
          >
            <User size={18} />
          </Link>

          {/* LOGOUT BUTTON */}
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg border border-border-gray bg-card-bg hover:bg-red-500/10 hover:text-red-500 transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => (
          <div key={i} className="bg-card-bg border border-border-gray p-6 rounded-2xl shadow-sm">

            <div className="flex justify-between items-center mb-4">
              <span className="text-text-dim text-sm">{stat.title}</span>
              {stat.icon}
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{stat.value}</span>
              {stat.trend && (
                <span className="text-xs text-green-500 font-medium">
                  {stat.trend}
                </span>
              )}
            </div>

          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ASSET OVERVIEW */}
        <div className="bg-card-bg border border-border-gray p-6 rounded-2xl">

          <h2 className="text-lg font-semibold mb-6">
            Your Asset Overview
          </h2>

          {myNfts.length === 0 ? (

            <p className="text-text-dim text-sm">
              You haven't minted any NFTs yet.
            </p>

          ) : (

            <div className="grid grid-cols-2 gap-4 max-h-85 overflow-y-auto pr-2">

              {myNfts.map((nft) => (

                <Link
                  key={nft.nft_id}
                  to={`/nft/${nft.nft_id}`}
                  className="relative group overflow-hidden rounded-xl border border-border-gray bg-black/40 p-2"
                >

                  <img
                    src={nft.media_url}
                    alt={nft.name}
                    className="aspect-square w-full object-cover rounded-lg mb-3 group-hover:scale-105 transition-transform"
                  />

                  <div className="flex justify-between items-center px-1">
                    <span className="text-sm font-medium">
                      {nft.name}
                    </span>

                    <span className="text-xs text-text-dim font-mono">
                      Minted
                    </span>
                  </div>

                </Link>

              ))}

            </div>

          )}

        </div>

        {/* SHARE HOLDINGS */}
        <div className="bg-card-bg border border-border-gray p-6 rounded-2xl">

          <h2 className="text-lg font-semibold mb-6">
            Share Holdings
          </h2>

          <div className="space-y-3 max-h-85 overflow-y-auto pr-2">

            {myShares.length === 0 ? (

              <p className="text-text-dim text-sm">
                You currently don't own any shares.
              </p>

            ) : (

              myShares.map((share, index) => {

                return (

                  <div
                    key={share.id || index}
                    onClick={() => navigate(`/nft/${share.nft_id}`)}
                    className="flex justify-between items-center bg-black/20 p-4 rounded-xl border border-border-gray hover:border-accent-blue/50 transition-colors"
                  >

                    {/* LEFT SECTION */}
                    <div className="flex items-center gap-4">

                      <img
                        src={share.nft.media_url}
                        alt={share.nft.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />

                      <div>
                        <h4 className="text-sm font-bold">
                          {share.nft.name}
                        </h4>
                      </div>

                    </div>

                    {/* RIGHT SECTION */}
                    <div className="text-right">

                      <p className="text-sm font-semibold">
                        {Number(share.percent_owned).toFixed(2)}% Owned
                      </p>

                      <p className="text-[10px] text-text-dim uppercase tracking-wider">
                        Ownership Stake
                      </p>

                    </div>

                  </div>

                )

              })
            )}

          </div>

        </div>

      </div>
    </div>
  );
}