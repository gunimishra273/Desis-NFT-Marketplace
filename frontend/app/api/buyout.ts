import api from "./axios";

const USE_MOCK = false;

let mockProposals = [
  {
    buyout_id: "BO1",
    buyer_id: "userA",
    premium: 10,
    offer_price: 1320,
    status: "PENDING"
  },
  {
    buyout_id: "BO2",
    buyer_id: "userB",
    premium: 12,
    offer_price: 1344,
    status: "PENDING"
  }
];

export const proposeBuyout = async (payload: any) => {
  if (USE_MOCK) {
    const newProposal = {
      buyout_id: "BO" + (mockProposals.length + 1),
      buyer_id: payload.buyer_id || "currentUser",
      premium: payload.premium_percentage,
      offer_price: payload.offered_price,
      status: "PENDING"
    };

    mockProposals.push(newProposal);

    return { data: newProposal };
  }

  return api.post("/buyout/propose", payload);
};

export const getBuyoutProposals = async (nftId: string) => {
  if (USE_MOCK) {
    return {
      data: {
        nft_id: nftId,
        proposals: mockProposals
      }
    };
  }

  return api.get(`/buyout/nft/${nftId}/proposals`);
};

export const acceptBuyout = async (buyoutId: string) => {
  if (USE_MOCK) {
    mockProposals = mockProposals.map((p) =>
      p.buyout_id === buyoutId
        ? { ...p, status: "ACCEPTED" }
        : { ...p, status: "REJECTED" }
    );

    return { data: { success: true } };
  }

  return api.post(`/buyout/${buyoutId}/accept`);
};