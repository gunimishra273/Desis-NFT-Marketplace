
export default function Portfolio() {
  const transactions = [
    { action: "Mint", asset: "Abstract Orb", qty: 1, price: "₹ 150", date: "01-04-2023 5:35 AM", status: "Complete" },
    { action: "Buy Shares", asset: "Digital City", qty: 1000, price: "₹ 150", date: "01-05-2023 3:33 AM", status: "Complete" },
    { action: "Minted", asset: "Bored Ape #4123", qty: 1, price: "₹ 150", date: "01-05-2023 4:54 AM", status: "Complete" },
  ];

  return (
    <div className="p-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <div className="lg:col-span-2 bg-card-bg border border-border-gray rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold">Portfolio Summary</h2>
            <span className="text-xs font-medium text-text-dim">Total value: ₹ 1,12,340</span>
          </div>
          <div className="h-48 flex items-end gap-1 px-2">
             {/* Mock Chart Bars */}
             {[40, 70, 45, 90, 65, 80, 50, 95, 60, 85].map((h, i) => (
               <div key={i} className="flex-1 bg-accent-blue/20 rounded-t-sm hover:bg-accent-blue transition-colors cursor-pointer" style={{height: `${h}%`}} />
             ))}
          </div>
        </div>
        <div className="bg-card-bg border border-border-gray rounded-2xl p-6">
          <h3 className="text-sm font-bold mb-4">Active Buyout Proposals</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-black/40 rounded-xl border border-border-gray">
              <span className="text-xs font-medium">Proposal #1</span>
              <span className="text-[10px] bg-green-500/20 text-green-500 px-2 py-1 rounded-full font-bold uppercase">Complete</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-black/40 rounded-xl border border-border-gray opacity-50">
              <span className="text-xs font-medium">Proposal #2</span>
              <span className="text-[10px] bg-orange-500/20 text-orange-500 px-2 py-1 rounded-full font-bold uppercase tracking-tighter">Pending</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card-bg border border-border-gray rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border-gray font-bold text-sm">Transaction Ledger</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-text-dim border-b border-border-gray">
                <th className="p-4 font-bold uppercase tracking-wider">Action</th>
                <th className="p-4 font-bold uppercase tracking-wider">Asset</th>
                <th className="p-4 font-bold uppercase tracking-wider">Quantity</th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Price</th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-gray">
              {transactions.map((t, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-medium">{t.action}</td>
                  <td className="p-4 text-accent-blue font-bold">{t.asset}</td>
                  <td className="p-4 font-mono">{t.qty}</td>
                  <td className="p-4 text-right font-bold">{t.price}</td>
                  <td className="p-4 text-right"><span className="text-green-500 font-bold">● {t.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}