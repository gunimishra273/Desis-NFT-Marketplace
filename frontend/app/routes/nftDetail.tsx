import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { getNftById } from "../api/nfts";
import { ArrowLeft } from "lucide-react";

export default function NftDetail() {
  const { id } = useParams();
  const [nft, setNft] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    const fetchNft = async () => {
      try {
        const res = await getNftById(id as string);
        setNft(res.data.nft);
      } catch (err) {
        setError("NFT not found");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchNft();
  }, [id]);

  if (loading) {
    return <div className="p-8">Loading NFT details...</div>;
  }

  if (error || !nft) {
    return (
      <div className="p-8 text-red-500">
        {error || "NFT not found"}
        <Link to="/marketplace" className="block mt-4 underline">
          Go back to marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Back Button */}
      <Link
        to="/marketplace"
        className="flex items-center gap-2 text-sm text-text-dim mb-6 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image Section */}
        <div className="rounded-2xl overflow-hidden border border-border-gray">
          <img
            src={nft.media_url}
            alt={nft.name}
            onClick={() => setShowPreview(true)}
            className="w-full h-96 object-cover cursor-pointer hover:opacity-90 transition"
          />
        </div>

        {/* Details Section */}
        <div>
          <h1 className="text-3xl font-bold mb-4">{nft.name}</h1>

          <p className="text-text-dim mb-6">
            {nft.description || "No description provided."}
          </p>

          <div className="bg-card-bg border border-border-gray rounded-2xl p-6 space-y-4">
            {/* Owner */}
            <div className="flex justify-between">
              <span className="text-text-dim">Owner</span>
              <span className="font-medium">
                {nft.creator?.username || "Unknown"}
              </span>
            </div>

            {/* Created At */}
            <div className="flex justify-between">
              <span className="text-text-dim">Created At</span>
              <span className="font-medium">
                {nft.created_at
                  ? new Date(nft.created_at).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>

            {/* Fractionalization Info */}
            {nft.is_fractionalized ? (
              <div className="flex justify-between">
                <span className="text-text-dim">Total Shares</span>
                <span className="font-medium">
                  {nft.total_shares}
                </span>
              </div>
            ) : (
              <div className="text-sm text-text-dim">
                This NFT is not fractionalized.
              </div>
            )}
          </div>
        </div>
      </div>

     {/* Fullscreen Image Modal */}
{showPreview && (
  <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
    
    {/* Close Button */}
    <button
      onClick={() => setShowPreview(false)}
      className="absolute top-6 right-6 text-white bg-black/60 hover:bg-black px-4 py-2 rounded-full text-sm"
    >
      ✕ Close
    </button>

    {/* Image */}
    <img
      src={nft.media_url}
      alt={nft.name}
      className="max-h-[90%] max-w-[90%] rounded-xl shadow-2xl"
    />
  </div>
)}
    </div>
  );
}