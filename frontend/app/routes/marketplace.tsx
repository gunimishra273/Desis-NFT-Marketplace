import { Clock } from "lucide-react";

export default function Marketplace() {
  const auctions = [
    { name: "Bored Ape #4123", shares: 10000, sold: 6500, price: 15.50, timeLeft: "02h 15m 30s" },
    { name: "Digital City", shares: 1000, sold: 450, price: 125.00, timeLeft: "05h 10m 15s" },
    { name: "Abstract Orb", shares: 5000, sold: 5000, price: 8.20, timeLeft: "Ended" },
  ];

  return (
    <div className="p-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <span className="text-green-500 text-xs font-bold flex items-center gap-1 mb-1 italic">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Market Open
          </span>
          <h1 className="text-2xl font-bold tracking-tight">Live NFT Share Auctions</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {auctions.map((item, i) => (
          <div key={i} className="bg-card-bg border border-border-gray rounded-2xl overflow-hidden group">
            <div className="aspect-video bg-gray-800 relative">
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-2">
                <Clock size={12} className="text-accent-blue" /> {item.timeLeft}
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-lg mb-1">{item.name}</h3>
              <p className="text-xs text-text-dim mb-4">Total Shares: {item.shares.toLocaleString()}</p>
              
              <div className="space-y-4">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-text-dim uppercase">Current Price</span>
                  <span className="text-accent-blue">₹ {item.price}/Share</span>
                </div>
                
                <div>
                  <div className="flex justify-between text-[10px] mb-2 font-bold uppercase tracking-wider">
                    <span>Shares Sold</span>
                    <span>{((item.sold/item.shares)*100).toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-black rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent-blue rounded-full transition-all duration-1000" 
                      style={{ width: `${(item.sold/item.shares)*100}%` }}
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button className="flex-1 bg-accent-blue py-2.5 rounded-xl text-xs font-bold hover:bg-blue-600 transition-all active:scale-95">
                    View & Bid
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}