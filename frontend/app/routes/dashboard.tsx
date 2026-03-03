import { useEffect, useState } from "react";
import { Wallet, LogOut } from "lucide-react";
import { useOutletContext } from "react-router";
import { logoutUser } from "../api/auth";
import { getMyNfts } from "../api/nfts";
import { toast, Toaster } from "react-hot-toast";
import { Link } from "react-router";

export default function Dashboard() {
  const { user } = useOutletContext<{ user: any }>();
  const balance = user?.wallet?.balance || 0;

  const [myNfts, setMyNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyNfts = async () => {
      try {
        const res = await getMyNfts();
        setMyNfts(res.data.nfts);
      } catch (err) {
        console.error("Error fetching NFTs", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyNfts();
  }, []);

  const handleLogout = async () => {
    const toastId = toast.loading("Logging out...");
    try {
      await logoutUser();
      toast.success("See you soon!", { id: toastId });
      setTimeout(() => {
        window.location.href = "/auth";
      }, 1000);
    } catch (err) {
      toast.error("Logout failed.", { id: toastId });
    }
  };

  return (
    <div className="p-8">
      <Toaster position="top-center" />

      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-text-dim">
            Welcome back,{" "}
            <span className="text-accent-blue font-medium">
              {user?.username}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-card-bg border border-border-gray px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
            <Wallet size={16} />
            ₹ {balance.toLocaleString()}
          </div>

          <button
            onClick={handleLogout}
            className="p-2 rounded-lg border border-border-gray bg-card-bg hover:bg-red-500/10 hover:text-red-500 transition-colors"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* My NFTs Section */}
      <div>
        <h2 className="text-lg font-semibold mb-6">
          Your Minted NFTs
        </h2>

        {loading ? (
          <div className="text-text-dim">Loading your NFTs...</div>
        ) : myNfts.length === 0 ? (
          <div className="bg-card-bg border border-border-gray p-6 rounded-2xl text-text-dim">
            You haven't minted any NFTs yet.
            <Link
              to="/mint"
              className="block mt-4 bg-accent-blue py-2 px-4 rounded-xl text-center font-bold w-fit"
            >
              Mint Your First NFT
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.isArray(myNfts) && myNfts.map((nft) => (
              <Link
                to={`/nft/${nft.nft_id}`}
                key={nft.nft_id}
                className="bg-card-bg border border-border-gray rounded-2xl overflow-hidden hover:border-accent-blue transition-colors"
              >
                <img
                  src={nft.media_url}
                  alt={nft.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-bold text-lg">
                    {nft.name}
                  </h3>
                  <p className="text-sm text-text-dim line-clamp-2">
                    {nft.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}