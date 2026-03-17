import { useState } from "react";
import { toast } from "react-hot-toast";
import { createAuction } from "../api/auction";

interface Props {
  nft: any;
  ownership: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateAuctionModal({ nft,ownership, onClose, onSuccess }: Props) {

  const [sellPercent, setSellPercent] = useState(10);
  const [startPrice, setStartPrice] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(false);
  const actualPercent = (sellPercent / 100) * ownership;
  const percentValue = actualPercent;

  const handleCreate = async () => {

    const startValue = Number(startPrice);
    const minValue = Number(minPrice);
    const selectedEndTime = new Date(endTime);
    const now = new Date();

    if (selectedEndTime <= now) {
      toast.error("Auction end time must be in the future");
      return;
    }

    if (actualPercent <= 0) {
      toast.error("Invalid percentage selected");
      return;
    }

    if (!startValue || startValue <= 0) {
      toast.error("Enter valid start price");
      return;
    }

    if (!endTime) {
      toast.error("Select auction end time");
      return;
    }

    if (minValue && minValue > startValue) {
      toast.error("Minimum price cannot exceed start price");
      return;
    }

    try {

      setLoading(true);

      await createAuction({
        nft_id: nft.nft_id,
        percent_to_sell: percentValue,
        start_price: startValue,
        min_price: minValue || undefined,
        end_time: endTime
      });

      toast.success("Auction created successfully");

      onSuccess();
      onClose();

    } catch (err: any) {

      console.error(err);

      toast.error(
        err?.response?.data?.message || "Auction creation failed"
      );

    } finally {

      setLoading(false);

    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

      <div className="bg-card-bg p-6 rounded-2xl w-96 space-y-4">

        <h2 className="text-lg font-bold">
          Create Auction
        </h2>

        <p className="text-xs text-text-dim">
          Your Ownership: <span className="text-white">{ownership}%</span>
        </p>

        {/* Percent input */}

        <div className="space-y-2">

          <label className="text-sm text-text-dim">
            Sell {sellPercent}% of your ownership
          </label>

          <input
            type="range"
            min="1"
            max="100"
            value={sellPercent}
            onChange={(e) => setSellPercent(Number(e.target.value))}
            className="w-full accent-blue"
          />

          <p className="text-xs text-text-dim">
            You will sell <span className="text-white font-semibold">
              {actualPercent.toFixed(2)}%
            </span> of the NFT
          </p>

        </div>

        {/* Start price */}

        <input
          type="number"
          placeholder="Start price (per 1%)"
          value={startPrice}
          onChange={(e) => setStartPrice(e.target.value)}
          className="w-full bg-black border border-border-gray rounded-lg p-3"
        />

        {/* Min price */}

        <input
          type="number"
          placeholder="Minimum price"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="w-full bg-black border border-border-gray rounded-lg p-3"
        />

        {/* End time */}

        <input
          type="datetime-local"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          className="w-full bg-black border border-border-gray rounded-lg p-3"
        />

        {/* Buttons */}

        <div className="flex gap-3 pt-2">

          <button
            onClick={onClose}
            className="flex-1 border border-border-gray rounded-lg py-2"
          >
            Cancel
          </button>

          <button
            onClick={handleCreate}
            disabled={loading}
            className="flex-1 bg-accent-blue rounded-lg py-2 font-bold"
          >
            {loading ? "Creating..." : "Create"}
          </button>

        </div>

      </div>

    </div>
  );
}