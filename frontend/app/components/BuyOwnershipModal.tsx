import { toast } from "react-hot-toast";
import { useEffect, useState } from "react";
import { buyFromAuction } from "../api/auction";

interface Props {
  auction: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BuyOwnershipModal({ auction, onClose, onSuccess }: Props) {

  const [percent, setPercent] = useState("");
  const [price, setPrice] = useState(Number(auction.current_price || 0));

  const currentPrice = price;
  const remainingPercent = Number(auction.percent_available);

  const qty = Number(percent) || 0;
  const totalPrice = qty * currentPrice;

  const calculateCurrentPrice = () => {
    const now = new Date().getTime();
    const start = new Date(auction.start_time).getTime();

    const hoursElapsed = (now - start) / (1000 * 60 * 60);

    let p =
        Number(auction.start_price) *
        Math.exp(-Number(auction.decay_rate) * hoursElapsed);

    if (p < Number(auction.min_price)) {
        p = Number(auction.min_price);
    }

    return p;
    };

  const handleBuy = async () => {

    if (!qty || qty <= 0) {
      toast.error("Enter valid ownership percentage");
      return;
    }

    if (qty > remainingPercent) {
      toast.error("Not enough ownership available");
      return;
    }

    try {

        await buyFromAuction({
          auction_id: auction.auction_id,
          percent_to_buy: qty
        });

        toast.success("Ownership purchased successfully");

        onSuccess();
        onClose();

        } catch (err: any) {

        console.error(err);

        toast.error(
            err?.response?.data?.message || "Purchase failed"
        );

    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
        setPrice(calculateCurrentPrice());
    }, 1000);

    return () => clearInterval(interval);
    }, []);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

      <div className="bg-card-bg p-6 rounded-2xl w-96 space-y-4">

        <h2 className="text-lg font-bold">
          Buy Ownership
        </h2>

        {/* Remaining shares */}

        <div className="text-sm text-text-dim">
          Remaining Ownership: <b>{remainingPercent}%</b>
        </div>

        {/* Current price */}

        <div className="text-sm text-text-dim">
          Current Price: <b>₹ {currentPrice.toFixed(2)}</b> per 1%
        </div>

        {/* Input */}

        <input
          type="number"
          placeholder="Ownership % to buy"
          value={percent}
          min={0.01}
          max={remainingPercent}
          step={0.01}
          onChange={(e) => setPercent(e.target.value)}
          className="w-full bg-black border border-border-gray rounded-lg p-3"
        />

        {/* Total price */}

        {qty > 0 && (
          <div className="text-sm font-semibold">
            Total Price: ₹ {totalPrice.toLocaleString()}
          </div>
        )}

        {/* Buttons */}

        <div className="flex gap-3 pt-2">

          <button
            onClick={onClose}
            className="flex-1 border border-border-gray rounded-lg py-2"
          >
            Cancel
          </button>

          <button
            onClick={handleBuy}
            className="flex-1 bg-accent-blue rounded-lg py-2 font-bold"
          >
            Confirm Buy
          </button>

        </div>

      </div>

    </div>
  );
}