import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { getNftById } from "../api/nfts";
import { getOwnershipForNft } from "../api/ownership";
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
  const [ownershipPercent, setOwnershipPercent] = useState(0);

  useEffect(() => {

    const fetchData = async () => {

      try {

        const nftRes = await getNftById(id as string);
        setNft(nftRes.data.nft);

        const ownerRes = await getOwnershipForNft(id as string);
        setOwnershipPercent(ownerRes.data.percent_owned);

      } catch (err) {

        console.error(err);

      } finally {

        setLoading(false);

      }

    };

    if (id) fetchData();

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
        <ArrowLeft size={16} />
        Back
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

        {/* IMAGE */}
        <div className="w-full max-w-[420px] aspect-square overflow-hidden rounded-2xl cursor-pointer">
          <img
            src={nft.media_url}
            alt={nft.name}
            onClick={() => setPreviewOpen(true)}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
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
          {/* OWNERSHIP DISTRIBUTION */}
          {nft.ownerships && nft.ownerships.length > 0 && (
            <div className="mt-6 bg-card-bg border border-border-gray rounded-2xl p-6">

              <h2 className="text-lg font-semibold mb-4">
                Ownership Distribution
              </h2>

              <div className="space-y-4">

                {nft.ownerships.map((owner: any, i: number) => {

                  const percent = Number(owner.percent_owned);

                  return (
                    <div key={i}>

                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">
                          {owner.user?.username || "Unknown"}
                        </span>

                        <span className="text-accent-blue font-semibold">
                          {percent.toFixed(2)}%
                        </span>
                      </div>

                      <div className="w-full bg-black/30 rounded-full h-2">
                        <div
                          className="bg-accent-blue h-2 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                    </div>
                  );

                })}

              </div>
            </div>
          )}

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

      {auctionOpen && (
        <CreateAuctionModal
          nft={nft}
          ownership={ownershipPercent}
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