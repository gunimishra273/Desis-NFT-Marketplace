import api from "./axios";

// Mint NFT (image upload)
export const mintNft = (formData: FormData) =>
  api.post("/nfts", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

// Get logged-in user's NFTs
export const getMyNfts = () => api.get("/nfts/me");

// Get all NFTs (Marketplace)
export const getAllNfts = () => api.get("/nfts");

// Get single NFT by id
export const getNftById = (id: string) => api.get(`/nfts/${id}`);