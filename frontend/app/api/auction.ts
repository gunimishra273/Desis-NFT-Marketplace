import api from "./axios";

/* ---------------- AUCTIONS ---------------- */

// Get all active auctions
export const getActiveAuctions = () => 
  api.get("/auctions");

// Get auctions created by logged-in user
export const getMyAuctions = () => 
  api.get("/auctions/my-auctions");

// Create new auction
export const createAuction = (data: {
  nft_id: string;
  percent_to_sell: number;
  start_price: number;
  min_price?: number;
  end_time: string;
}) => api.post("/auctions", data);

// Buy percentage from auction
export const buyFromAuction = (data: {
  auction_id: string;
  percent_to_buy: number;
}) => api.post("/auctions/buy", data);

// Cancel auction
export const deleteAuction = (auction_id: string) =>
  api.delete(`/auctions/${auction_id}`);