import { useState } from "react";
import { proposeBuyout } from "../../api/buyout";

export default function CreateBuyoutModal({ nftId, onClose }: any) {
  const [premium, setPremium] = useState("");
  const [offer, setOffer] = useState("");

  const submit = async () => {
    await proposeBuyout({
      nft_id: nftId,
      premium_percentage: Number(premium),
      offered_price: Number(offer)
    });

    onClose();
    alert("Buyout proposal submitted");
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center">

      <div className="bg-card-bg p-6 rounded-xl w-96">

        <h2 className="text-lg font-semibold mb-4">
          Propose Buyout
        </h2>

        <input
          placeholder="Premium %"
          value={premium}
          onChange={(e) => setPremium(e.target.value)}
          className="w-full mb-3 p-2 border border-border-gray rounded"
        />

        <input
          placeholder="Offer Price"
          value={offer}
          onChange={(e) => setOffer(e.target.value)}
          className="w-full mb-4 p-2 border border-border-gray rounded"
        />

        <div className="flex gap-2">

          <button
            onClick={submit}
            className="bg-white text-black px-4 py-2 rounded"
          >
            Submit
          </button>

          <button
            onClick={onClose}
            className="border border-border-gray px-4 py-2 rounded"
          >
            Cancel
          </button>

        </div>

      </div>

    </div>
  );
}