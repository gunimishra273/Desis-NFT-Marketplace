import { useState } from "react";
import { Upload, Info, XCircle } from "lucide-react";
import api from "../api/axios"; // if you have a create endpoint

export default function Mint() {
  const [shares, setShares] = useState(1000);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  const removeImage = () => {
    setSelectedFile(null);
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
  };

  const onSubmit = async () => {
    if (!name.trim()) return alert("Enter NFT name");
    const form = new FormData();
    form.append("name", name);
    form.append("description", description);
    form.append("total_shares", String(shares));
    if (selectedFile) form.append("image", selectedFile);

    setSubmitting(true);
    try {
      // adjust endpoint name to your backend
      const res = await api.post("/nfts", form, { headers: { "Content-Type": "multipart/form-data" } });
      alert("Minted!");
      // optionally redirect to dashboard
      window.location.href = "/";
    } catch (err) {
      console.error(err);
      alert("Mint failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-8 italic">Mint & Fractionalize</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6 bg-card-bg p-6 rounded-2xl border border-border-gray">
          <div>
            <label className="block text-xs font-bold text-text-dim uppercase mb-2">NFT Name</label>
            <input value={name} onChange={(e)=>setName(e.target.value)} type="text" placeholder="e.g. CryptoCactus" className="w-full bg-black border border-border-gray rounded-xl p-3 outline-none focus:border-accent-blue" />
          </div>

          <div>
            <label className="block text-xs font-bold text-text-dim uppercase mb-2">Description</label>
            <textarea value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="A unique desert NFT..." className="w-full bg-black border border-border-gray rounded-xl p-3 h-24 outline-none focus:border-accent-blue" />
          </div>

          <div>
            <label className="block text-xs font-bold text-text-dim uppercase mb-2">Upload Image</label>

            <div className="border-2 border-dashed border-border-gray rounded-xl p-4">
              {!preview ? (
                <label className="flex flex-col items-center justify-center cursor-pointer gap-2 p-4">
                  <Upload size={32} className="mb-2" />
                  <input type="file" accept="image/*" className="hidden" onChange={onFileChange} />
                  <span className="text-sm text-text-dim">Click to select image</span>
                </label>
              ) : (
                <div className="relative">
                  <img src={preview} alt="preview" className="w-full h-48 object-cover rounded-lg" />
                  <button onClick={removeImage} className="absolute top-3 right-3 bg-black/60 p-2 rounded-full">
                    <XCircle size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8 bg-card-bg p-6 rounded-2xl border border-border-gray">
          <div>
            <div className="flex justify-between items-center mb-6">
              <label className="text-xs font-bold text-text-dim uppercase">Fractionalization</label>
              <Info size={16} className="text-text-dim" />
            </div>

            {/* Keep the total shares slider (dummy/fractionalization UI kept) */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span>Total Shares</span>
                <span className="text-accent-blue font-bold">{shares.toLocaleString()}</span>
              </div>
              <input type="range" min="100" max="10000" step="100" value={shares} onChange={(e) => setShares(Number(e.target.value))} className="w-full h-1.5 bg-black rounded-lg appearance-none cursor-pointer accent-accent-blue" />
            </div>

            <p className="text-[10px] text-text-dim leading-relaxed">Splitting your NFT into shares allows multiple investors to own a piece. This increases liquidity and market accessibility.</p>
          </div>

          <button disabled={submitting} onClick={onSubmit} className="w-full bg-accent-blue py-4 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-transform">
            {submitting ? "Minting..." : "Mint & Fractionalize NFT"}
          </button>
        </div>
      </div>
    </div>
  );
}