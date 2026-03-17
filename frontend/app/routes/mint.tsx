import { useState } from "react";
import { Upload, XCircle } from "lucide-react";
import api from "../api/axios";
import { toast } from "react-hot-toast";

export default function Mint() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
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
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  };

  const onSubmit = async () => {

    if (!name.trim()) {
      return toast.error("NFT name is required");
    }

    if (!selectedFile) {
      return toast.error("Please upload an image");
    }

    const form = new FormData();
    form.append("name", name.trim());
    form.append("description", description.trim());
    form.append("image", selectedFile);

    setSubmitting(true);

    const toastId = toast.loading("Minting your NFT...");

    try {

      await api.post("/nfts", form);

      toast.success("NFT minted successfully!", { id: toastId });

      setTimeout(() => {
        window.location.href = "/";
      }, 1000);

    } catch (err: any) {

      console.error(err);

      toast.error(
        err?.response?.data?.error || "Minting failed",
        { id: toastId }
      );

    } finally {

      setSubmitting(false);

    }
  };
  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-8 italic">Mint NFT</h1>

      <div className="space-y-6 bg-card-bg p-6 rounded-2xl border border-border-gray">

        {/* NFT Name */}
        <div>
          <label className="block text-xs font-bold text-text-dim uppercase mb-2">
            NFT Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            type="text"
            placeholder="e.g. CryptoCactus"
            className="w-full bg-black border border-border-gray rounded-xl p-3 outline-none focus:border-accent-blue"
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
            placeholder="Describe your NFT..."
            className="w-full bg-black border border-border-gray rounded-xl p-3 h-24 outline-none focus:border-accent-blue"
          />
        </div>

        {/* Upload Image */}
        <div>
          <label className="block text-xs font-bold text-text-dim uppercase mb-2">
            Upload Image
          </label>

          <div className="border-2 border-dashed border-border-gray rounded-xl p-4">

            {!preview ? (
              <label className="flex flex-col items-center justify-center cursor-pointer gap-2 p-4">
                <Upload size={32} />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onFileChange}
                />
                <span className="text-sm text-text-dim">
                  Click to select image
                </span>
              </label>
            ) : (
              <div className="relative">
                <img
                  src={preview}
                  alt="preview"
                  onClick={() => setPreviewOpen(true)}
                  className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-90"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-3 right-3 bg-black/60 p-2 rounded-full"
                >
                  <XCircle size={18} />
                </button>
              </div>

            )}

          </div>
        </div>

        {/* Mint Button */}
        <button
          disabled={submitting}
          onClick={onSubmit}
          className="w-full bg-accent-blue py-4 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-transform"
        >
          {submitting ? "Minting..." : "Mint NFT"}
        </button>

      </div>
            {/*Full image preview modal */}
      {previewOpen && preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">

          <div className="relative max-w-4xl w-full p-4">

            {/* Close Button */}
            <button
              onClick={() => setPreviewOpen(false)}
              className="absolute top-4 right-4 bg-black/70 p-2 rounded-full"
            >
              <XCircle size={22} />
            </button>

            {/* Full Image */}
            <img
              src={preview}
              alt="Full Preview"
              className="w-full max-h-[80vh] object-contain rounded-lg"
            />

          </div>

        </div>
      )}
    </div>

  );
}