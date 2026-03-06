import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { getNftById, fractionalizeNft } from "../api/nfts";
import { ArrowLeft, X } from "lucide-react";
import { toast } from "react-hot-toast";

export default function NftDetail() {
  const { id } = useParams();

  const [nft, setNft] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  const [shares, setShares] = useState("");
  const [showFractionalize, setShowFractionalize] = useState(false);
  const [fractionalizing, setFractionalizing] = useState(false);

  useEffect(() => {
    const fetchNft = async () => {
      try {
        const res = await getNftById(id as string);
        setNft(res.data.nft);
      } catch {
        setError("NFT not found");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchNft();
  }, [id]);

  const handleFractionalize = async () => {
    console.log("Confirm fractionalize clicked");

    if (!shares || Number(shares) <= 0) {
      toast.error("Enter valid number of shares");
      return;
    }

    try {
      setFractionalizing(true);

      await fractionalizeNft(nft.nft_id, Number(shares));

      toast.success("NFT fractionalized successfully");

      const updated = await getNftById(id as string);
      setNft(updated.data.nft);

      setShares("");
      setShowFractionalize(false);

    } catch (err: any) {
      console.error(err);
      toast.error(
        err?.response?.data?.message || "Fractionalization failed"
      );
    } finally {
      setFractionalizing(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading NFT details...</div>;
  }

  if (error || !nft) {
    return (
      <div className="p-8 text-red-500">
        {error}
        <Link to="/" className="block mt-4 underline">
          Go back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl">
      <Link
        to="/"
        className="flex items-center gap-2 text-sm text-text-dim mb-6 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

        {/* IMAGE */}
        <div className="rounded-2xl overflow-hidden border border-border-gray">
          <img
            src={nft.media_url}
            alt={nft.name}
            className="w-full h-full object-cover cursor-pointer"
            onClick={() => setPreviewOpen(true)}
          />
        </div>

        {/* DETAILS */}
        <div>
          <h1 className="text-3xl font-bold mb-4">
            {nft.name}
          </h1>

          <p className="text-text-dim mb-6">
            {nft.description}
          </p>

          {/* NFT INFO */}
          <div className="bg-card-bg border border-border-gray rounded-2xl p-6 space-y-4">

            <div className="flex justify-between">
              <span className="text-text-dim">Owner</span>
              <span className="font-medium">
                {nft.creator?.username || "Unknown"}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-text-dim">Created At</span>
              <span className="font-medium">
                {new Date(nft.created_at).toLocaleDateString()}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-text-dim">Total Shares</span>
              <span className="font-medium">
                {nft.total_shares}
              </span>
            </div>

          </div>

          {/* ACTION BUTTONS */}
          <div className="mt-6 flex gap-4">

            {nft.total_shares === 1 && (
              <button
                onClick={() => setShowFractionalize(true)}
                className="flex-1 bg-black border border-border-gray text-white py-3 rounded-lg font-medium hover:border-white transition"
              >
                Fractionalize
              </button>
            )}

            <button
              className="flex-1 bg-black border border-border-gray text-white py-3 rounded-lg font-medium hover:border-white transition"
            >
              Start Auction
            </button>

          </div>

          {/* FRACTIONALIZE FORM */}
          {showFractionalize && nft.total_shares === 1 && (
            <div className="mt-6 bg-card-bg border border-border-gray rounded-2xl p-6 space-y-4">

              <input
                type="number"
                placeholder="Number of shares"
                value={shares}
                onChange={(e) => setShares(e.target.value)}
                className="w-full bg-black border border-border-gray rounded-lg p-3"
              />

              <button
                onClick={handleFractionalize}
                disabled={fractionalizing}
                className="w-full bg-white text-black py-3 rounded-lg"
              >
                {fractionalizing ? "Fractionalizing..." : "Confirm Fractionalization"}
              </button>

            </div>
          )}

        </div>
      </div>

      {/* IMAGE PREVIEW MODAL */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="relative max-w-3xl w-full">

            <button
              onClick={() => setPreviewOpen(false)}
              className="absolute top-3 right-3 bg-black/60 p-2 rounded-full"
            >
              <X size={20} />
            </button>

            <img
              src={nft.media_url}
              alt={nft.name}
              className="w-full h-[70vh] object-contain bg-black"
            />

          </div>
        </div>
      )}

    </div>
  );
}