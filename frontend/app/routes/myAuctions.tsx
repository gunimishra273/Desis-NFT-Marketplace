import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";

import { getMyAuctions, deleteAuction } from "../api/auction";

export default function MyAuctions() {

  const [auctions, setAuctions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchAuctions = async () => {

    try {

      const res = await getMyAuctions();
      setAuctions(res.data);

    } catch (err) {

      console.error(err);
      toast.error("Failed to load auctions");

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchAuctions();
  }, []);

  const handleDelete = async (auction_id: string) => {

    try {

      setDeleting(auction_id);

      await deleteAuction(auction_id);

      toast.success("Auction successfully deleted");

      // Instead of removing, just disable it
      setAuctions(prev =>
        prev.map(a =>
          a.auction_id === auction_id
            ? { ...a, is_active: false }
            : a
        )
      );

    } catch (err: any) {

      console.error(err);

      toast.error(
        err?.response?.data?.message || "Delete failed"
      );

    } finally {

      setDeleting(null);

    }

  };

  if (loading) {
    return <div className="p-8">Loading your auctions...</div>;
  }

  return (

    <div className="p-8 max-w-6xl">

      <Link
        to="/"
        className="flex items-center gap-2 text-sm text-text-dim mb-6 hover:text-white"
      >
        <ArrowLeft size={16}/>
        Back
      </Link>

      <h1 className="text-3xl font-bold mb-8">
        My Auctions
      </h1>

      {auctions.length === 0 && (
        <div className="text-text-dim">
          You haven't created any auctions yet.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {auctions.map((auction) => {

          const inactive = !auction.is_active;
          const soldPercent = auction.initial_percent - auction.percent_available;

          return (

            <div
              key={auction.auction_id}
              className={`bg-card-bg border border-border-gray rounded-2xl overflow-hidden
              ${inactive ? "opacity-70" : ""}`}
            >

              {/* NFT Image */}

              <img
                src={auction.nft?.media_url}
                alt={auction.nft?.name}
                className="w-full h-48 object-cover"
              />

              <div className="p-4 space-y-3">

                <div className="flex justify-between items-center">

                  <h2 className="font-semibold text-lg">
                    {auction.nft?.name}
                  </h2>

                  {!auction.is_active && (
                    <span className="text-xs bg-gray-700 px-2 py-1 rounded">
                      Inactive
                    </span>
                  )}

                </div>

                <div className="text-sm text-text-dim space-y-1">

                  {/* <div className="flex justify-between">
                    <span>Percent Selling</span>
                    <span className="text-white">
                      {auction.initial_percent}%
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Percent Sold</span>
                    <span className="text-white">
                      {auction.initial_percent - auction.percent_available}%
                    </span>
                  </div> */}

                  {/* <div className="w-full bg-gray-700 h-2 rounded">
                    <div
                        className="bg-green-500 h-2 rounded"
                        style={{ width: `${soldPercent}%` }}
                    />
                   </div> */}

                   <div className="text-xs text-text-dim flex justify-between mb-1">
                    <span>Sold</span>
                    <span>
                        {soldPercent}% / {auction.initial_percent}%
                    </span>
                    </div>

                    <div className="w-full bg-gray-700 h-2 rounded">
                    <div
                        className="bg-green-500 h-2 rounded"
                        style={{ width: `${(soldPercent / auction.initial_percent) * 100}%` }}
                    />
                    </div>

                  <div className="flex justify-between">
                    <span>Start Price</span>
                    <span className="text-white">
                      {auction.start_price}
                    </span>
                  </div>

                  {auction.min_price && (
                    <div className="flex justify-between">
                      <span>Min Price</span>
                      <span className="text-white">
                        {auction.min_price}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Ends</span>
                    <span className="text-white">
                      {new Date(auction.end_time).toLocaleDateString()}
                    </span>
                  </div>

                </div>

                {/* Delete Button */}

                <button
                  onClick={() => handleDelete(auction.auction_id)}
                  disabled={inactive || deleting === auction.auction_id}
                  className={`w-full mt-3 flex items-center justify-center gap-2 rounded-lg py-2 font-medium
                    ${
                      inactive
                        ? "bg-gray-600 cursor-not-allowed"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                >

                  <Trash2 size={16}/>

                  {inactive
                    ? "Auction Inactive"
                    : deleting === auction.auction_id
                    ? "Deleting..."
                    : "Delete Auction"}

                </button>

              </div>

            </div>

          );

        })}

      </div>

    </div>

  );

}