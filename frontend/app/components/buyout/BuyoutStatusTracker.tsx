export default function BuyoutStatusTracker() {

  const steps = [
    "Proposal Accepted",
    "NFT Locked",
    "Escrow Transfer",
    "Payout Distribution",
    "Shares Burned",
    "Ownership Transfer"
  ];

  return (
    <div className="space-y-3">

      {steps.map((step, i) => (

        <div key={i} className="flex items-center gap-2">

          <div className="w-3 h-3 bg-green-500 rounded-full"></div>

          <span>{step}</span>

        </div>

      ))}

    </div>
  );
}