import { useState, useRef } from "react";
import { mintNft } from "../api/nfts";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

export default function Mint() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;

    const file = e.target.files[0];
    setImage(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImage(null);
    setPreview(null);

    // Reset file input field
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleMint = async () => {
    if (!name || !description || !image) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("image", image);

      await mintNft(formData);

      toast.success("NFT Minted Successfully 🚀");
      navigate("/");
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Mint failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-8 italic">
        Mint Your NFT
      </h1>

      <div className="space-y-6 bg-card-bg p-6 rounded-2xl border border-border-gray">

        {/* NFT Name */}
        <div>
          <label className="block text-xs font-bold text-text-dim uppercase mb-2">
            NFT Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-black border border-border-gray rounded-xl p-3"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-text-dim uppercase mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-black border border-border-gray rounded-xl p-3 h-24"
          />
        </div>

        {/* Upload */}
        <div>
          <label className="block text-xs font-bold text-text-dim uppercase mb-2">
            Upload Image
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full"
          />

          {/* Preview */}
          {preview && (
            <div className="mt-4 border border-border-gray rounded-xl overflow-hidden relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-64 object-cover"
              />

              {/* Remove Button */}
              <button
                onClick={handleRemoveImage}
                className="absolute top-3 right-3 bg-red-600 text-white text-xs px-3 py-1 rounded-full hover:bg-red-700 transition-colors"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Mint Button */}
        <button
          onClick={handleMint}
          disabled={loading}
          className="w-full bg-accent-blue py-3 rounded-xl font-bold hover:scale-[1.02] transition-transform"
        >
          {loading ? "Minting..." : "Mint NFT"}
        </button>
      </div>
    </div>
  );
}