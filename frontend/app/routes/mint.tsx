import { useState } from "react";
import { Upload, Info } from "lucide-react";

export default function Mint() {
  const [shares, setShares] = useState(1000);

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-8 italic italic">Mint & Fractionalize</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6 bg-card-bg p-6 rounded-2xl border border-border-gray">
          <div>
            <label className="block text-xs font-bold text-text-dim uppercase mb-2">NFT Name</label>
            <input type="text" placeholder="e.g. CryptoCactus" className="w-full bg-black border border-border-gray rounded-xl p-3 outline-none focus:border-accent-blue" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text-dim uppercase mb-2">Description</label>
            <textarea placeholder="A unique desert NFT..." className="w-full bg-black border border-border-gray rounded-xl p-3 h-24 outline-none focus:border-accent-blue" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text-dim uppercase mb-2">Upload Image</label>
            <div className="border-2 border-dashed border-border-gray rounded-xl p-10 flex flex-col items-center justify-center text-text-dim hover:border-accent-blue cursor-pointer transition-colors">
              <Upload size={32} className="mb-2" />
              <span className="text-sm">Click or drag to upload</span>
            </div>
          </div>
        </div>

        <div className="space-y-8 bg-card-bg p-6 rounded-2xl border border-border-gray">
          <div>
            <div className="flex justify-between items-center mb-6">
              <label className="text-xs font-bold text-text-dim uppercase">Fractionalization</label>
              <Info size={16} className="text-text-dim" />
            </div>
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span>Total Shares</span>
                <span className="text-accent-blue font-bold">{shares.toLocaleString()}</span>
              </div>
              <input type="range" min="100" max="10000" step="100" value={shares} onChange={(e) => setShares(Number(e.target.value))} className="w-full h-1.5 bg-black rounded-lg appearance-none cursor-pointer accent-accent-blue" />
            </div>
            <p className="text-[10px] text-text-dim leading-relaxed">Splitting your NFT into shares allows multiple investors to own a piece. This increases liquidity and market accessibility.</p>
          </div>
          <button className="w-full bg-accent-blue py-4 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-transform">
            Mint & Fractionalize NFT
          </button>
        </div>
      </div>
    </div>
  );
}