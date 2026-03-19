import BuyoutStatusTracker from "../components/buyout/BuyoutStatusTracker";

export default function BuyoutStatusPage() {

  return (
    <div className="p-8 max-w-xl">

      <h1 className="text-2xl mb-6">
        Buyout Status
      </h1>

      <BuyoutStatusTracker />

    </div>
  );
}