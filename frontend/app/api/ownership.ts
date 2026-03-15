import api from "./axios";

export const getMyOwnerships = () => 
  api.get("/ownership/my");

export const getOwnershipForNft = (nftId: string) =>
  api.get(`/ownership/${nftId}`);