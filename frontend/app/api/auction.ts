import api from "./axios";

/* ---------------- AUCTIONS ---------------- */

// Get all active auctions
export const getActiveAuctions = () => 
  api.get("/auctions/active");

// Get expired auctions for logged in seller
export const getExpiredAuctions = () => 
  api.get("/auctions/expired");

// Create new auction
export const createAuction = (data: {
  nft_id: string;
  share_quantity: number;
  start_price: number;
  min_price: number;
  end_time: string;
}) => api.post("/auctions", data);

// Buy shares from auction
export const buyFromAuction = (data: {
  auction_id: string;
  quantity_to_buy: number;
}) => api.post("/auctions/buy", data);