import { Wallet, PieChart, Activity, Layers } from "lucide-react";

export default function Dashboard() {
  const stats = [
    { title: "Wallet Balance", value: "₹ 12,340", icon: <Wallet size={20} className="text-blue-500" /> },
    { title: "Portfolio Value", value: "₹ 18,920", icon: <PieChart size={20} className="text-blue-400" />, trend: "+12%" },
    { title: "Active Assets", value: "4", icon: <Activity size={20} className="text-purple-500" /> },
    { title: "Total Shares", value: "120", icon: <Layers size={20} className="text-orange-500" /> },
  ];

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="bg-card-bg border border-border-gray px-4 py-2 rounded-lg text-sm font-medium">
          Wallet: ₹ 12,340
        </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => (
          <div key={i} className="bg-card-bg border border-border-gray p-6 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <span className="text-text-dim text-sm">{stat.title}</span>
              {stat.icon}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{stat.value}</span>
              {stat.trend && <span className="text-xs text-green-500 font-medium">{stat.trend}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Asset Overview */}
        <div className="bg-card-bg border border-border-gray p-6 rounded-2xl">
          <h2 className="text-lg font-semibold mb-6">Your Asset Overview</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative group overflow-hidden rounded-xl border border-border-gray bg-black/40 p-2">
              <div className="aspect-square bg-gradient-to-br from-purple-900/20 to-blue-900/20 rounded-lg mb-3 flex items-center justify-center text-xs text-text-dim">Cool NFT</div>
              <div className="flex justify-between items-center px-1">
                <span className="text-sm font-medium">Cool</span>
                <span className="text-xs text-text-dim font-mono">Minted</span>
              </div>
            </div>
            <div className="relative group overflow-hidden rounded-xl border border-border-gray bg-black/40 p-2">
              <div className="aspect-square bg-gradient-to-br from-orange-900/20 to-red-900/20 rounded-lg mb-3 flex items-center justify-center text-xs text-text-dim">Monkey NFT</div>
              <div className="flex justify-between items-center px-1">
                <span className="text-sm font-medium">Monkey</span>
                <span className="text-xs text-text-dim font-mono">Minted</span>
              </div>
            </div>
          </div>
        </div>

        {/* Share Holdings */}
        <div className="bg-card-bg border border-border-gray p-6 rounded-2xl">
          <h2 className="text-lg font-semibold mb-6">Share Holdings</h2>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex justify-between items-center bg-black/20 p-4 rounded-xl border border-border-gray hover:border-accent-blue/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-accent-blue/10 rounded-lg flex items-center justify-center text-accent-blue text-xs font-bold">%</div>
                  <div>
                    <h4 className="text-sm font-bold">Bored Ape #4123</h4>
                    <p className="text-[10px] text-text-dim uppercase tracking-wider">10% Owned · 120 Shares</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">₹ 12.30/Share</p>
                  <p className="text-[10px] text-text-dim">Total: ₹ 1,476.00</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}