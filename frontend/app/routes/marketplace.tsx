import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getActiveAuctions } from "../api/auction";
import BuyOwnershipModal from "../components/BuyOwnershipModal";

export default function Marketplace() {

  // ADDED STATE
  const [auctions, setAuctions] = useState<any[]>([]);
  const [selectedAuction, setSelectedAuction] = useState<any>(null);

  // ---------------------------
  // ADDED: price calculation
  // ---------------------------
  const calculateCurrentPrice = (auction: any) => {
    const now = new Date().getTime();
    const start = new Date(auction.start_time).getTime();

    const hoursElapsed = (now - start) / (1000 * 60 * 60);

    let price =
      Number(auction.start_price) *
      Math.exp(-Number(auction.decay_rate) * hoursElapsed);

    if (price < Number(auction.min_price)) {
      price = Number(auction.min_price);
    }

    return price;
  };

  // ---------------------------
  // ADDED: timer formatter
  // ---------------------------
  const getTimeLeft = (endTime: string) => {
    const now = new Date().getTime();
    const end = new Date(endTime).getTime();

    const diff = end - now;

    if (diff <= 0) return "Ended";

    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    return `${h}h ${m}m ${s}s`;
  };

  // ---------------------------
  // ADDED: fetch auctions
  // ---------------------------
  const fetchAuctions = async () => {
    try {
      const res = await getActiveAuctions();

      const formatted = res.data.map((a: any) => ({
        ...a,
        current_price: calculateCurrentPrice(a)
      }));

      setAuctions(formatted);
    } catch (err) {
      console.error(err);
    }
  };

  const openBuyModal = (auction: any) => {
    setSelectedAuction(auction);
  };

  // ---------------------------
  // ADDED: load on mount
  // ---------------------------
  useEffect(() => {
    fetchAuctions();
  }, []);

  // ---------------------------
  // ADDED: global 1 sec timer
  // ---------------------------
  useEffect(() => {
    const interval = setInterval(() => {

      setAuctions((prev) =>
        prev.map((a) => ({
          ...a,
          current_price: calculateCurrentPrice(a)
        }))
      );

    }, 1000);

    return () => clearInterval(interval);

  }, []);

  return (
    <div className="p-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <span className="text-green-500 text-xs font-bold flex items-center gap-1 mb-1 italic">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Market Open
          </span>

          <h1 className="text-2xl font-bold tracking-tight">
            Live NFT Share Auctions
          </h1>
        </div>
      </div>

      {/* -------------------------------- */}
      {/* Auction Grid */}
      {/* -------------------------------- */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {auctions.map((item, i) => {

          // ADDED calculations
          const totalPercent = Number(item.initial_percent);
          const remainingPercent = Number(item.percent_available);
          const soldPercent = ((totalPercent - remainingPercent) / totalPercent) * 100;
          const timeLeft = getTimeLeft(item.end_time);

          return (
            <div
              key={i}
              className="bg-card-bg border border-border-gray rounded-2xl overflow-hidden group"
            >

              {/* NFT IMAGE */}

              <div className="aspect-video bg-gray-800 relative">

                <Link to={`/nft/${item.nft?.nft_id}`}>

                  <img
                    src={item.nft?.media_url}
                    alt={item.nft?.name}
                    className="w-full h-full object-cover cursor-pointer select-none"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                  />

                </Link>

                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-2">
                  <Clock size={12} className="text-accent-blue" />
                  {timeLeft}
                </div>

              </div>

              <div className="p-5">

                {/* NFT NAME */}

                <h3 className="font-bold text-lg mb-1">
                  {item.nft?.name || "NFT"}
                </h3>

                <p className="text-xs text-text-dim mb-4">
                  Total Ownership For Sale: {totalPercent}%
                </p>

                <div className="space-y-4">

                  {/* PRICE */}

                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-text-dim uppercase">
                      Current Price
                    </span>

                    <span className="text-accent-blue">
                      {item.current_price?.toFixed(2)} / 1%
                    </span>
                  </div>

                  {/* PROGRESS BAR */}

                  <div>
                    <div className="flex justify-between text-[10px] mb-2 font-bold uppercase tracking-wider">
                      <span><span>Ownership Sold</span></span>
                      <span>{soldPercent.toFixed(0)}%</span>
                    </div>

                    <div className="h-1.5 w-full bg-black rounded-full overflow-hidden">

                      <div
                        className="h-full bg-accent-blue rounded-full transition-all duration-1000"
                        style={{
                          width: `${soldPercent}%`
                        }}
                      />

                    </div>
                  </div>

                  {/* BUY BUTTON */}

                  <div className="flex gap-2 pt-2">

                    <button
                      onClick={() => openBuyModal(item)}
                      disabled={item.percent_available === 0 || timeLeft === "Ended"}
                      className="flex-1 bg-accent-blue py-2.5 rounded-xl text-xs font-bold hover:bg-blue-600 transition-all active:scale-95 disabled:opacity-50"
                    >
                      Buy
                    </button>

                  </div>

                </div>
              </div>
            </div>
          );
        })}
      </div>
      {selectedAuction && (
        <BuyOwnershipModal
          auction={selectedAuction}
          onClose={() => setSelectedAuction(null)}
          onSuccess={fetchAuctions}
        />
      )}
    </div>
  );
}