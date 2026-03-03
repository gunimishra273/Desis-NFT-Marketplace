import { useEffect, useState } from "react";
import { getAllNfts } from "../api/nfts";
import { Link } from "react-router";

export default function Marketplace() {
  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNfts = async () => {
      try {
        const res = await getAllNfts();
        setNfts(res.data.nfts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchNfts();
  }, []);

  if (loading) return <div className="p-8">Loading NFTs...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">
        NFT Marketplace
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.isArray(nfts) && nfts.map((nft) => (
          <div
            key={nft.nft_id}
            className="bg-card-bg border border-border-gray rounded-2xl overflow-hidden"
          >
            <img
              src={nft.media_url}
              alt={nft.name}
              className="w-full h-48 object-cover"
            />
            <div className="p-4">
              <h3 className="font-bold text-lg">{nft.name}</h3>
              <p className="text-sm text-text-dim">
                {nft.description}
              </p>

              <Link
                to={`/nft/${nft.nft_id}`}
                className="block mt-4 bg-accent-blue py-2 rounded-xl text-center font-bold"
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}