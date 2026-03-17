import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { getNftById } from "../api/nfts";
import { ArrowLeft, X } from "lucide-react";
import CreateAuctionModal from "../components/CreateAuctionModal";
import CreateBuyoutModal from "../components/buyout/CreateBuyoutModal";

export default function NftDetail() {

  const { id } = useParams();

  const [nft, setNft] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [auctionOpen, setAuctionOpen] = useState(false);
  const [buyoutOpen, setBuyoutOpen] = useState(false);

  useEffect(() => {

    const fetchNft = async () => {

      try {

        const res = await getNftById(id as string);

        setNft(res.data.nft);

      } catch {

        console.error("NFT not found");

      } finally {

        setLoading(false);

      }

    };

    if (id) fetchNft();

  }, [id]);

  if (loading) {
    return <div className="p-8">Loading NFT...</div>;
  }

  if (!nft) {
    return (
      <div className="p-8 text-red-500">
        NFT not found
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
        <ArrowLeft size={16}/>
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

          <div className="bg-card-bg border border-border-gray rounded-2xl p-6 space-y-4">

            <div className="flex justify-between">
              <span className="text-text-dim">Creator</span>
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

          </div>

          {/* AUCTION BUTTON (placeholder) */}
          <button
            onClick={() => setAuctionOpen(true)}
            className="mt-6 w-full bg-black border border-border-gray text-white py-3 rounded-lg font-medium hover:border-white transition"
          >
            Create Auction
          </button>

        <div className="mt-6 border border-border-gray rounded-xl p-4">

          <h2 className="text-lg font-semibold mb-2">
            Buyout
          </h2>

          <div className="flex gap-3">

            <button
              onClick={() => setBuyoutOpen(true)}
              className="border px-4 py-2 rounded"
            >
              Propose Buyout
            </button>

            <Link
              to={`/nft/${id}/buyouts`}
              className="border px-4 py-2 rounded"
            >
              View Proposals
            </Link>

          </div>

        </div>

        </div>
      </div>

      {/* IMAGE PREVIEW */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">

          <div className="relative max-w-3xl w-full">

            <button
              onClick={() => setPreviewOpen(false)}
              className="absolute top-3 right-3 bg-black/60 p-2 rounded-full"
            >
              <X size={20}/>
            </button>

            <img
              src={nft.media_url}
              alt={nft.name}
              className="w-full h-[70vh] object-contain bg-black"
            />

          </div>

        </div>
      )}

      {auctionOpen && (
        <CreateAuctionModal
          nft={nft}
          onClose={() => setAuctionOpen(false)}
          onSuccess={() => {
            setAuctionOpen(false);
          }}
        />
      )}

      {buyoutOpen && (
        <CreateBuyoutModal
          nftId={id}
          onClose={() => setBuyoutOpen(false)}
        />
      )}

    </div>
  );
}